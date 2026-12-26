// The witch's film with the parrot's feather (folk.js, 'try'): is the unicorn whole in the picture in every shot? Come on foot, both the
// way of the old story and after the boat to the castle.
//   SPEED=3 ONLY=old,fair node cdp.mjs tests/t-heks-try.mjs      (pictures tmp-shots/heks-<way>-<second>.png)
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const W = 750,
    H = 313,
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
      await t.ev(
        `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
      );
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: +(process.env.VW || W), height: +(process.env.VH || H), deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  const AT = [0.7, 1.5, 2.3, 3.6, 6.5, 9, 11.2, 13, 16, 19, 21.4, 23, 25.5, 28.5, 31, 34.5];
  for (const way of (process.env.ONLY || 'old,fair').split(',')) {
    // (from a point elsewhere in the forest: at the witch's own point the film has begun before anybody can look)
    await t.ev(`__p.story('The owl: in the forest')`);
    await t.sleep(1500);
    await ready();
    await t.ev(`__p.evening(false)`);
    await t.ev(`__p.gear({ feathers: ['papegaai'], wingTry: false })`);
    if (way === 'fair') await t.ev(`__p.gear({ fair: { step: 'done', prints: [], ribbon: 1 }, sawMama: true, star: 'worn' })`);
    await t.ev('__p.placeAt(-13, -42.9)');
    await t.sleep(400);
    await t.ev('__p.walkTo(-25.7, -39.4)');
    for (let i = 0; i < 80 && !(await js('!!__p.playing()')); i++) await t.sleep(100);
    console.log('---', way, JSON.stringify(await js(`({ girl: __p.posOf('girl'), uni: __p.info().uni })`)));
    let next = 0;
    for (let i = 0; i < 1200; i++) {
      const q = await js(`({ ...__p.toy("heks"), runs: !!__p.playing() })`);
      if (!q.runs && i > 5) break;
      if (next < AT.length && q.t >= AT[next]) {
        await t.ev('__p.speed(0.1)');
        // the unicorn's box on the screen: feet, top, and both sides
        const [ux, uz] = await js('__p.info().uni'),
          pts = await js(`[[0,0],[0,0.95],[-0.55,0.4],[0.55,0.4]].map(([a, b]) => __p.screenOf(${ux} + a, (__p.info().h || 0) + b, ${uz}))`);
        await t.shot(`tmp-shots/heks-${way}-${next}.png`);
        console.log(way, next, q.t, 'uni feet', pts[0].slice(0, 2).map(Math.round).join(','), 'top', Math.round(pts[1][1]), 'sides', Math.round(pts[2][0]), Math.round(pts[3][0]));
        await t.ev('__p.speed(3)');
        next++;
      }
      await t.sleep(60);
    }
    console.log(way, 'after', JSON.stringify(await js(`({ playing: !!__p.playing(), wingTry: __p.gear().wingTry, feathers: __p.gear().feathers })`)));
  }
}
