// Gifts worn on the head, by everybody, one at a time (wear.js): a flower, then a boot (the flower comes off), then an
// apple (eaten: the boot stays), a reload (still on). Grandma's own flower and a boot from wear.js take turns. Animals
// put it on too. Close-up shots at 750 x 313.
//   SERVE=8766 node cdp.mjs tests/t-paper-wear.mjs        ONLY=candy|oma|animals
import { execSync } from 'child_process';
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '';
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const load = async (q = '') => {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
    await t.go(`http://127.0.0.1:${port}/paper/?test${q}`);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(2500);
  };
  const near = async (name, dx = -1.6, dz = 1.2) => {
    const p = await t.ev(`(f => f && [f.x, f.z])(__p.dbg.figures.find(f => f.name === '${name}'))`);
    await t.ev(`__p.placeAt(${p[0] + dx}, ${p[1] + dz})`);
    await t.sleep(2000);
  };
  const kids = name => t.ev(`__p.dbg.figures.find(f => f.name === '${name}').mesh.children.length`);
  const give = async (name, kind) => {
    const r = await t.ev(`__p.likesTry('${name}', '${kind}')`);
    await t.sleep(2800);
    return r;
  };
  const look = async (name, file) => {
    file = `tmp-shots/${file}.png`;
    await t.shot(file);
    const sc = await t.ev(`__p.screenOf('${name}')`);
    if (sc)
      execSync(
        `sips -c 240 360 --cropOffset ${Math.max(0, Math.round(sc[1] * 2 - 170))} ${Math.max(0, Math.round(sc[0] * 2 - 180))} ${file} --out ${file.replace('.png', '-near.png')}`,
        { stdio: 'ignore' }
      );
  };
  if (!only || only === 'candy') {
    // (a story game: only that is saved)
    await load('');
    await t.ev(`localStorage.removeItem('eh-paper-save-test')`);
    await load('');
    await t.ev(`__p.quest({ stage: 'baby' })`);
    await near('suikerspin', -1.8, 1.3);
    const k0 = await kids('suikerspin');
    await give('suikerspin', 'bloem');
    ok((await t.ev(`__p.wears('suikerspin')`)) === 'bloem', 'the candy floss lady wears the flower');
    await look('suikerspin', 'wear-spin-flower');
    await give('suikerspin', 'laars');
    ok((await t.ev(`__p.wears('suikerspin')`)) === 'laars', 'then the boot');
    ok((await kids('suikerspin')) === k0 + 1, 'and only the boot: the flower came off');
    await look('suikerspin', 'wear-spin-boot');
    await give('suikerspin', 'appel');
    ok((await t.ev(`__p.wears('suikerspin')`)) === 'laars', 'an apple is eaten: the boot stays');
    await t.sleep(5000);
    await load('');
    await near('suikerspin', -1.8, 1.3);
    ok((await t.ev(`__p.wears('suikerspin')`)) === 'laars', 'after a reload she still wears the boot');
    ok((await kids('suikerspin')) === k0 + 1, 'one boot');
  }
  if (!only || only === 'oma') {
    await load('&set=dorp');
    await near('oma', -1.4, 1.0);
    const k0 = await kids('oma');
    ok((await give('oma', 'bloem')) === 'own', "grandma's own flower in her hair");
    ok((await kids('oma')) === k0 + 1, 'one thing on her');
    ok((await give('oma', 'laars')) === 'plain', 'a boot: she turns it over and puts it on');
    ok(
      (await t.ev(`__p.wears('oma')`)) === 'laars' && (await kids('oma')) === k0 + 1,
      'the boot, and the flower came off'
    );
    await look('oma', 'wear-oma-boot');
    await give('oma', 'bloem');
    ok(
      (await t.ev(`__p.gear()`)).worn?.oma?.kind && (await kids('oma')) === k0 + 1,
      'a flower again: the boot came off'
    );
  }
  if (!only || only === 'animals') {
    for (const [set, name, kind] of [
      ['wei', 'koe', 'sok'],
      ['regenboog', 'flamingo', 'laars'],
      ['regenboog', 'suikerspin', 'bloem'],
      ['regenboog', 'kind', 'sok'],
      ['regenboog', 'konijn', 'bloem'],
      ['strand', 'zeehond', 'sok'],
      ['dorp', 'kip', 'bloem'],
      ['kasteel', 'koning', 'laars']
    ]) {
      await load('&set=' + set);
      await near(name, -1.8, 1.4);
      const r = await give(name, kind);
      ok((await t.ev(`__p.wears('${name}')`)) === kind, `${name} wears the ${kind} (${r})`);
      await look(name, `wear-${name}-${kind}`);
    }
  }
}
