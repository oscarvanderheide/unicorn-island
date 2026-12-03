import { execSync } from 'child_process';
// Every gift an answer by what they are (likes.js PLAIN): one of each kind of one with each kind of thing, as if she gave
// it (__p.likesTry). A shot of each mid-answer at 750 x 313; afterwards nothing is left over (no card, no lean).
//   SERVE=8766 node cdp.mjs tests/t-paper-kinds.mjs        ONLY=<set>
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '';
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const CASES = {
    dorp: [
      ['oma', 'appel', 'bite'],
      ['kip', 'appel', 'peck'],
      ['hond', 'appel', 'nibble'],
      ['koe', 'sok', 'chew'],
      ['muzikant', 'laars', 'huh']
    ],
    regenboog: [
      ['suikerspin', 'bloem', 'smell'],
      ['flamingo', 'laars', 'tug'],
      ['konijn', 'sok', 'toss'],
      ['alpaca', 'regenboog', 'lick'],
      ['suikerspin', 'regenboog', 'lick']
    ],
    strand: [
      ['zeehond', 'appel', 'gulp'],
      ['meeuw', 'sok', 'tug']
    ],
    kasteel: [
      ['draakje', 'sok', 'toast'],
      ['koning', 'appel', 'bite']
    ]
  };
  for (const [set, cases] of Object.entries(CASES)) {
    if (only && only !== set) continue;
    await t.go(`http://127.0.0.1:${port}/paper/?test&set=${set}`);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(2500);
    for (const [name, kind, act] of cases) {
      const p = await t.ev(`(f => f && [f.x, f.z, f.H])(__p.dbg.figures.find(f => f.name === '${name}'))`);
      if (!p) {
        ok(false, `${name} on ${set}`);
        continue;
      }
      await t.ev(`__p.placeAt(${p[0] - 1.6}, ${p[1] + 1.2})`);
      await t.sleep(1800);
      const kids0 = await t.ev(`__p.dbg.figures.find(f => f.name === '${name}').mesh.children.length`);
      const worn0 = (await t.ev(`__p.wears('${name}')`)) ? 1 : 0;
      const r = await t.ev(`__p.likesTry('${name}', '${kind}')`);
      ok(r === 'plain' || r === 'love', `${name} takes ${kind}: ${r} (${act})`);
      await t.sleep(act === 'toss' ? 1000 : 600);
      const file = `tmp-shots/kinds-${name}-${kind}.png`;
      await t.shot(file);
      ok(
        (await t.ev(`__p.dbg.figures.find(f => f.name === '${name}').mesh.children.length`)) > kids0,
        `${name}: the ${kind} at the mouth`
      );
      // (a close look: 360 x 240 of the shot round them, for the eye)
      const sc = await t.ev(`__p.screenOf('${name}')`);
      if (sc) {
        const cx = Math.max(0, Math.round(sc[0] * 2 - 180)),
          cy = Math.max(0, Math.round(sc[1] * 2 - 150));
        execSync(`sips -c 240 360 --cropOffset ${cy} ${cx} ${file} --out ${file.replace('.png', '-near.png')}`, {
          stdio: 'ignore'
        });
      }
      await t.sleep(2600);
      const left = await t.ev(
        `(f => [f.mesh.children.length, f.lean || 0])(__p.dbg.figures.find(f => f.name === '${name}'))`
      );
      // (what they put on stays on their head, wear.js: one card more)
      const worn = (await t.ev(`__p.wears('${name}')`)) ? 1 : 0;
      ok(
        left[0] === kids0 - worn0 + worn && !left[1],
        `${name}: done, nothing left but what they wear (${left}, ${worn})`
      );
      ok(!(await t.ev(`__p.likes().busy`)).length, 'nobody still busy');
    }
  }
}
