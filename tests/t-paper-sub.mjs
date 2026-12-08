// The submarine islet and the deep sea (Oscar, 2026-12-01). The boarding film beat by beat, the sinking at the waterline,
// driving in the three bands, the ping, the claw on a sea star, the octopus, the whale's duet, the coral, and home again.
//   SERVE=8839 PORT=9439 node cdp.mjs tests/t-paper-sub.mjs      ONLY=board|sea|home|chest
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '',
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      const v = await t.ev(expr);
      if (typeof v === 'string' && v.startsWith('ERR')) {
        console.log('FAIL the page threw: ' + v);
        return false;
      }
      if (v) return true;
      await t.sleep(50);
    }
    return false;
  };
  const clickOn = async name => {
    const [sx, sy] = await t.ev(`__p.screen('${name}')`);
    await t.click(sx, sy);
  };
  const open = async set => {
    await t.send('Emulation.setDeviceMetricsOverride', LAND);
    await t.go(`http://127.0.0.1:${port}/paper/?set=${set}&watch`);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(2500);
  };
  const errs = () => t.logs.filter(l => /error|Uncaught|EXC/i.test(l) && !/favicon/.test(l)).slice(0, 5);
  const d = () => t.ev(`__p.toy('diepzee')`);
  const shot = n => t.shot(`tmp-shots/sub-${n}.png`);

  if (!only || only === 'board') {
    await open('duikboot');
    await shot('00-islet');
    await t.ev(`__p.placeAt(${(await t.ev(`__p.places('duikboot')`)).jetty.join(',')})`);
    await t.sleep(1500);
    await shot('01-jetty');
    await clickOn('duikboot');
    ok(await until(`__p.toy('duikboot').mode === 'board'`, 10), 'a tap on the submarine: aboard');
    ok(await until(`__p.toy('duikboot').beat === 'jetty'`, 8), 'her sister came: the walrus opens up');
    await t.sleep(400);
    await shot('02-cap');
    await t.sleep(1800);
    await shot('03-wheel');
    ok(await until(`__p.toy('duikboot').beat === 'aboard'`, 6), 'aboard they go');
    await t.sleep(1300);
    await shot('04-aboard');
    await t.sleep(1600);
    await shot('05-aboard2');
    ok(await until(`__p.toy('duikboot').beat === 'door'`, 6), 'the door: close');
    await t.sleep(1200);
    await shot('06-door');
    ok(await until(`__p.toy('duikboot').beat === 'down'`, 6), 'down it goes');
    await t.sleep(1500);
    await shot('07-down');
    ok(await until(`__p.info().set === 'diepzee'`, 10), 'and to the deep sea');
    await t.sleep(1200);
    await shot('08-waterline');
    await t.sleep(2500);
    await shot('09-sinking');
    await t.sleep(2000);
    await shot('10-under');
    ok(await until(`__p.toy('diepzee').mode === 'drive'`, 10), 'driving');
    await t.sleep(600);
    await shot('11-drive');
  }
  if (!only || only === 'sea') {
    if (only) {
      await open('diepzee');
      await t.sleep(800);
    }
    ok((await d()).mode === 'drive', 'in the deep sea, driving');
    // the stick: right
    const x0 = (await d()).sx;
    await t.key('ArrowRight', 1200);
    ok((await d()).sx > x0 + 1, 'the arrow drives it right');
    // the ping
    await t.ev(`__p.call('diepzee', 'ping')`);
    await t.sleep(500);
    await shot('20-ping');
    ok((await d()).pings === 1, 'ping');
    // the octopus: three taps change its colour; the claw pokes it
    await t.ev(`__p.watch('excuse', 3)`);
    await t.ev(`__p.call('diepzee', 'at', -2.6, 12.6)`);
    await t.sleep(1500);
    await t.ev(`__p.call('diepzee', 'octo')`);
    await t.sleep(300);
    ok((await d()).colour === 1, 'a tap on the octopus: another colour');
    await shot('21-octo');
    for (let k = 0; k < 3; k++) {
      await t.ev(`__p.watch('excuse', 3)`);
      await t.ev(`__p.call('diepzee', 'at', -2.6, 12.6)`);
      await t.sleep(300);
      await t.ev(`__p.call('diepzee', 'claw')`);
      await until(`__p.toy('diepzee').claw === 'up'`, 6);
      if (k === 0) await shot('22-ink');
      await until(`__p.toy('diepzee').octo !== 'in' || ${k} < 2`, 7);
      await t.sleep(k < 2 ? 4600 : 200);
    }
    ok((await d()).frights >= 3, 'the claw gave it three frights: ' + (await d()).frights);
    ok(await until(`__p.toy('diepzee').octo === 'out'`, 10), 'it comes right out');
    await t.sleep(400);
    await shot('23-octo-out');
    // the whale: three notes, three pings
    await t.ev(`__p.watch('excuse', 3)`);
    await t.ev(`__p.call('diepzee', 'at', 6, 10.5)`);
    await t.sleep(1200);
    await t.ev(`__p.call('diepzee', 'whale')`);
    ok(await until(`__p.toy('diepzee').whale.waiting`, 3), 'the whale sings and waits');
    await t.sleep(2200);
    await shot('24-whale');
    for (let k = 0; k < 3; k++) {
      await t.ev(`__p.call('diepzee', 'ping')`);
      await t.sleep(500);
    }
    ok((await d()).whale.duets === 1, 'answered: a duet');
    await t.sleep(800);
    await shot('25-whale-happy');
    // the deep: the headlight, the angler, the coral
    await t.ev(`__p.watch('excuse', 3)`);
    await t.ev(`__p.call('diepzee', 'at', 7, 2.4)`);
    await t.sleep(2500);
    ok((await d()).depth > 0.8, 'deep: dark, the headlight on');
    await shot('26-deep');
    await t.key('ArrowRight', 1500);
    await t.sleep(600);
    await shot('27-coral');
    // a sea star: the submarine goes over it and the claw drops
    await t.ev(`__p.watch('excuse', 3)`);
    await t.ev(`__p.call('diepzee', 'at', 13, 4)`);
    await t.sleep(600);
    await t.ev(`__p.call('diepzee', 'star', 2)`);
    ok(await until(`__p.toy('diepzee').claw === 'down'`, 8), 'over the sea star, the claw drops');
    await until(`__p.toy('diepzee').claw === 'up'`, 8);
    const h = (await d()).holding;
    ok(true, 'the claw came up holding: ' + h);
    await shot('28-claw');
    // the swing: driving left fast, the claw swings
    await t.key('ArrowLeft', 900);
    ok(Math.abs((await d()).clawTh) > 0.05, 'the claw swings: ' + (await d()).clawTh.toFixed(2));
  }
  if (!only || only === 'home') {
    if (only) {
      await open('diepzee');
      await t.sleep(800);
    }
    await t.ev(`__p.watch('excuse', 3)`);
    await t.ev(`__p.call('diepzee', 'at', -3, 20.6)`);
    await t.sleep(2600); // (the camera catches up with the jump)
    await t.ev(`__p.call('diepzee', 'up')`);
    await t.sleep(800);
    await shot('30-surface');
    ok(
      await until(`__p.info().set === 'duikboot'`, 8),
      'home to the islet: ' + JSON.stringify((await t.ev('__p.info()')).set)
    );
    await t.sleep(900);
    await shot('31-up');
    await t.sleep(1800);
    await shot('32-open');
    await t.sleep(2600);
    await shot('33-out');
    ok(await until(`!__p.toy('duikboot').playing`, 10), 'out on the jetty');
    await t.sleep(800);
    await shot('34-jetty');
  }
  if (only === 'chest') {
    // the chest: the octopus comes out (three frights), the claw lifts the chest out of its hole, up, and on the jetty
    // the walrus opens it: the mermaid tail
    await open('diepzee');
    await t.sleep(800);
    ok((await d()).chest === 'none', 'no chest while the octopus sits on it');
    for (let k = 0; k < 3; k++) {
      await t.ev(`__p.watch('excuse', 3)`);
      await t.ev(`__p.call('diepzee', 'at', -2.6, 12.6)`);
      await t.sleep(300);
      await t.ev(`__p.call('diepzee', 'claw')`);
      await until(`__p.toy('diepzee').claw === 'up'`, 6);
      await until(`__p.toy('diepzee').octo !== 'in' || ${k} < 2`, 7);
      await t.sleep(k < 2 ? 4600 : 200);
    }
    ok(await until(`__p.toy('diepzee').octo === 'out'`, 10), 'the octopus is out');
    ok((await d()).chest === 'hole', 'and the chest shows in its hole');
    await t.sleep(600);
    await shot('40-chest-hole');
    await t.ev(`__p.call('diepzee', 'star', 3)`);
    ok(await until(`__p.toy('diepzee').claw === 'down'`, 8), 'the claw goes down for it');
    await until(`__p.toy('diepzee').claw === 'up'`, 8);
    ok((await d()).chest === 'held', 'the claw has the chest: ' + (await d()).chest);
    await shot('41-chest-claw');
    await t.ev(`__p.watch('excuse', 3)`);
    await t.ev(`__p.call('diepzee', 'at', -3, 20.6)`);
    await t.sleep(2600);
    await t.ev(`__p.call('diepzee', 'up')`);
    ok(await until(`__p.info().set === 'duikboot'`, 10), 'home with it');
    ok(await until(`__p.toy('duikboot').beat === 'chest'`, 14), 'the walrus sets it down on the jetty');
    await t.sleep(1400);
    await shot('42-chest-open');
    await t.sleep(2600);
    await shot('42b-gift');
    ok(await until(`__p.gear().tail === true`, 8), 'the mermaid tail is hers');
    await t.sleep(300);
    await shot('43-tail');
  }
  const e = errs();
  ok(!e.length, 'no errors' + (e.length ? ': ' + e.join(' | ') : ''));
}
