// Dev mode (?dev): the story book is there, the readout says where she is, its report's link opens the same game at
// the same spot, and the plain game shows neither.   SERVE=8766 PORT=9401 node cdp.mjs tests/t-paper-dev.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, base = `http://127.0.0.1:${port}/paper/`, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const up = async () => { for (let i = 0; i < 40 && !(await t.ev('!!(window.__p && __p.info)')); i++) await t.sleep(500); await t.sleep(2500); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(base + '?dev&new'); await up();
  await t.ev(`__p.story('Morning: looking for the egg')`); await t.sleep(1500); await up();
  ok(await t.ev(`!!document.getElementById('points') && !!document.getElementById('devbar')`), 'the story book and the readout are there');
  const places = await t.ev(`__p.places(__p.info().set)`), name = Object.keys(places).find(n => n !== 'start') || 'start', p = places[name];
  await t.ev(`__p.placeAt(${p[0]}, ${p[1]})`); await t.sleep(3000);
  const shown = await t.ev(`document.querySelector('#devbar button').textContent`);
  ok(shown.includes(name), `the readout names the place: "${shown}"`);
  await t.shot('tmp-shots/dev-readout.png');
  await t.ev(`document.querySelector('#devbar button').click()`); await t.sleep(600);
  const report = await t.ev('window.__devReport') || '';
  console.log('     report: ' + report.split('\n')[0] + '  [link ' + (report.split('\n')[1] || '').length + ' chars]');
  const link = report.split('\n')[1] || '', girl = await t.ev('__p.info().girl');
  ok(/\?dev&load=/.test(link), 'the report carries a link that loads this game');
  await t.ev(`localStorage.removeItem('eh-paper-save-test')`);
  await t.go(link.replace(/^https?:\/\/[^/]+\/(unicorn-island|paper)\//, base)); await up();
  const back = await t.ev('__p.info().girl'), url = await t.ev('location.search');
  ok(Math.hypot(back[0] - girl[0], back[1] - girl[1]) < .6, `the link puts her back at the same spot (${back[0].toFixed(2)}, ${back[1].toFixed(2)} vs ${girl[0].toFixed(2)}, ${girl[1].toFixed(2)})`);
  ok(url === '?dev', `and the address is tidied to ${url}`);
  await t.go(base + '?test'); await up();
  ok(await t.ev(`!!document.getElementById('points')`), '?test still opens the story book');
  await t.go(base + '?set=dorp'); await up();
  ok(await t.ev(`!document.getElementById('devbar') && !document.getElementById('points')`), 'a plain look at a set has neither');
  const err = t.logs.filter(l => /^(EXC|LOG)/.test(l) && !/favicon/.test(l)); ok(!err.length, 'no errors on the page' + (err.length ? ': ' + err.slice(0, 3).join(' | ') : ''));
}
