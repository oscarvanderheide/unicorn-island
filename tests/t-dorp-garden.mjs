// The village's market garden (docs/islands/dorp-market-garden-plan.md): the flower table in the greenhouse, planting,
// pulling up, and that what was planted is kept. Drawn small and without the lens (px, dof): it is about what happens.
//   SERVE=8811 PORT=9311 node cdp.mjs tests/t-dorp-garden.mjs      ONLY=flowers|run|fetch|full|bouquet: one part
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
    ok('kept', JSON.stringify(await t.ev('__p.gear().tuin.spots')).includes('eigen|2.4.'));
  }
  if (!ONLY || ONLY === 'run') {
    await t.ev('__p.placeAt(-7, 11.6)');
    const c0 = (await toy('waterrad')).caught;
    await t.ev("__p.call('waterrad', 'spin')");
    await call('waterrad', 'shake', 'appel', -10.4, 8.2, 1.4);
    ok('fruit in the trough', await until("__p.toy('waterrad').way.includes('trough')", 8));
    ok('a bucket takes one up', await until("__p.toy('waterrad').lifted > 0", 12));
    ok('it is on a gutter', await until("__p.toy('waterrad').way.some(q => q[0] === 'g')", 15));
    ok(
      'and in her basket',
      await until(`__p.toy('waterrad').caught > ${c0}`, 45),
      JSON.stringify(await toy('waterrad'))
    );
  }
  if (!ONLY || ONLY === 'fetch') {
    await t.ev('__p.placeAt(-8, 12.2)');
    await t.sleep(300);
    // the last gutter the other way: it falls in the grass, and she goes and gets it
    const m0 = (await toy('waterrad')).missed,
      f0 = (await toy('kraam')).fetched;
    await call('waterrad', 'flip', 2);
    await call('waterrad', 'onto', 'peer', 2);
    ok('tilted, they fall in the grass', await until(`__p.toy('waterrad').missed > ${m0}`, 30));
    ok(
      'she fetches one',
      await until(`__p.toy('kraam').fetched > ${f0} || __p.toy('kraam').emptied > 0`, 30),
      JSON.stringify(await toy('kraam')).slice(0, 120)
    );
    ok('and is home again', await until("['home','empty','cut'].includes(__p.toy('kraam').mode)", 15));
  }
  if (!ONLY || ONLY === 'full') {
    await t.ev('__p.placeAt(-7, 11.6)');
    for (let i = 0; i < 5; i++) await t.ev("__p.call('kraam', 'into', 'appel')");
    ok('a full basket: she empties it', await until("__p.toy('kraam').emptied === 1", 12));
    ok('and cuts a new petal', await until("__p.toy('kraam').shapes === 1", 10));
    ok('five petals at the table', await until("__p.toy('kas').petals === 5", 5));
    ok('and she is home', await until("__p.toy('kraam').mode === 'home' && __p.toy('kraam').basket < 5", 10));
  }
  if (!ONLY || ONLY === 'bouquet') {
    await t.ev('__p.placeAt(-3, 10.8)');
    for (const k of ['rose', 'eigen|1.3.0.100|0', 'sun']) await t.ev(`__p.call('kraam', 'lay', '${k}', 0)`);
    ok('three on the paper', (await toy('kraam')).laid === 3);
    ok('no fourth', !(await t.ev("__p.call('kraam', 'lay', 'rose', 0)")));
    await call('kraam', 'take');
    ok('the bunch in her hands', await until("__p.toy('kraam').wrapped === 1", 8));
    await t.ev('__p.placeAt(8.2, 1.6)');
    await call('kraam', 'toHouse', 'oma');
    ok(
      "in grandma's window boxes",
      await until("__p.toy('kraam').boxes.oma === 3", 12),
      JSON.stringify((await toy('kraam')).boxes)
    );
    ok('kept', (await t.ev('__p.gear().tuin.boxes.oma.length')) === 3);
  }
  console.log(bad ? `${bad} FAILED` : 'all fine');
}
