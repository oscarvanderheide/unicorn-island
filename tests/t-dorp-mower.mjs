// The push mower in the village's shed (game/mower.js).
//   ONLY=hold   out of the shed, and close up while she pushes it in eight directions: her hands on the bar, nothing before her face
//   ONLY=edge   (AT=garden,hammock: only those) over the lawn's edge and back, put down there, and taken again with a real tap
//   ONLY=grass  the mown strips beside the high grass and the lawn, by day and in the evening
//   WHO=anna|fenna ONLY=hold|edge node cdp.mjs tests/t-dorp-mower.mjs      pictures: tmp-shots/mower-*.png
import { execFileSync } from 'node:child_process';
export default async function (t) {
  const port = process.env.SERVE || 8765,
    who = process.env.WHO || 'anna',
    only = process.env.ONLY || 'hold',
    m = () => t.ev(`__p.toy('maaier')`),
    until = async (f, secs) => {
      for (let i = 0; i < secs * 5; i++) {
        if (await f()) return true;
        await t.sleep(200);
      }
      return false;
    },
    mode = (w, secs = 8) => until(async () => (await m()).mode === w, secs),
    say = (ok, what, more) => console.log(ok ? 'ok   ' : 'FAIL ', what, JSON.stringify(more ?? '')),
    her = async () => (await t.ev('__p.info().girl')).slice(0, 2);
  await t.send('Emulation.setDeviceMetricsOverride', {
    width: 750,
    height: 313,
    deviceScaleFactor: only === 'hold' ? 4 : 2,
    mobile: true
  });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp&who=${who}`);
  await until(() => t.ev('!!window.__p'), 20);
  await t.sleep(2500);
  await t.ev('__p.placeAt(3, 20.4)');
  await t.sleep(1500);
  await t.ev(`__p.toyDo('maaier', 'shedTap')`);
  await t.sleep(2500);
  /** a piece of the picture round her, `half` points to each side */
  const close = async (name, half, [x, y, z]) => {
    // (the game all but stands still for it, or she has walked out of the piece)
    await t.ev('__p.speed(0.02)');
    const [px, py] = await t.ev(`__p.point(${x}, ${y}, ${z})`),
      f = `tmp-shots/mower-${who}-${name}.png`;
    await t.shot(f);
    await t.ev('__p.speed(3)');
    try {
      execFileSync('magick', [
        f,
        '-crop',
        `${half * 8}x${half * 8}+${Math.round((px - half) * 4)}+${Math.round((py - half) * 4)}`,
        '+repage',
        '-resize',
        '400x400',
        f
      ]);
    } catch {}
  };
  if (only === 'hold') await close('shed', 45, [4.15, 0.6, 19.3]);
  // (the doors may have fallen shut again while the picture was made: then the first tap opens them)
  for (let i = 0; i < 4 && (await m()).mode === 'shed'; i++) {
    await t.ev(`__p.toyDo('maaier', 'tap')`);
    await mode('held', 5);
  }
  say((await m()).mode === 'held', 'she has it');
  if (only === 'hold') {
    const ways = { e: [1, 0], w: [-1, 0], s: [0, 1], n: [0, -1], se: [1, 1], sw: [-1, 1], ne: [1, -1], nw: [-1, -1] };
    for (const [name, [dx, dz]] of Object.entries(ways)) {
      // (the garden's grass is long from west to east and three steps deep)
      await t.ev(`__p.placeAt(${-3 - dx}, ${23.5 - dz * 1.3})`);
      await t.sleep(900);
      await t.ev(`__p.walkTo(${-3 + dx * 3}, ${23.5 + dz * 1.4})`);
      await t.sleep(400);
      await until(() => t.ev(`__p.dbg.figures.find(f => f.name === 'girl').walking`), 3);
      await t.ev('__p.speed(0.02)');
      const [x, z] = await her();
      await close(name, 42, [x, 0.55, z]);
    }
    await t.sleep(1500);
    const [x, z] = await her();
    await close('still', 42, [x, 0.55, z]);
    await t.ev(`__p.toyDo('maaier', 'tap')`);
    await t.sleep(900);
    await close('down', 42, [x, 0.55, z]);
  } else if (only === 'grass') {
    // (two strips through the grass behind the garden, by day and in the evening)
    await t.ev('__p.placeAt(2, 23.4)');
    await t.sleep(700);
    for (const [x, z] of [
      [-4, 23.4],
      [-4, 24.2],
      [0, 24.4]
    ]) {
      await t.ev(`__p.walkTo(${x}, ${z})`);
      await until(async () => Math.hypot((await her())[0] - x, (await her())[1] - z) < 0.5, 8);
    }
    await t.shot('tmp-shots/mower-grass-day.png');
    await t.ev('__p.evening(true)');
    await t.sleep(500);
    await t.shot('tmp-shots/mower-grass-evening.png');
  } else
    for (const [name, x0, z0, dx, dz] of [
      ['garden', -2, 23, 0, 1],
      ['greenhouse', -11.5, 22, -1, 0],
      ['hammock', 6.5, 13.5, 1, 0],
      ['orchard', -13.5, 12, -1, 0],
      ['shed', 4.5, 20.6, 1, 0]
    ]) {
      if (process.env.AT && !process.env.AT.split(',').includes(name)) continue;
      const y0 = await t.ev(`__p.dbg.heightAt(${x0}, ${z0})`);
      let d = 0;
      while (d < 9 && (await t.ev(`__p.dbg.heightAt(${x0 + dx * d}, ${z0 + dz * d})`)) === y0) d += 0.1;
      const at = k => [x0 + dx * k, z0 + dz * k];
      for (const [what, k] of [
        ['at the edge', d - 0.15],
        ['on the sand', d + 0.5]
      ]) {
        await t.ev(`__p.placeAt(${at(Math.max(0, d - 2))})`);
        await t.sleep(700);
        say((await m()).mode === 'held', `${name}: she starts with it`);
        await t.ev(`__p.walkTo(${at(k)})`);
        await t.sleep(2600);
        say((await m()).mode === 'held', `${name}, ${what}: she still has it`, [await her(), d.toFixed(1)]);
        // (put down as a tap on her does)
        await t.ev(`__p.toyDo('maaier', 'tap')`);
        await t.sleep(1500);
        const lay = (await m()).at;
        for (const from of ['beside it', 'from afar']) {
          if (from === 'from afar') {
            await t.ev(`__p.toyDo('maaier', 'tap')`);
            await t.sleep(1200);
            await t.ev(`__p.placeAt(${at(d - 2.1)})`);
            await t.sleep(1800);
          }
          const h = await t.ev(`__p.dbg.heightAt(${lay})`),
            p = await t.ev(`__p.point(${lay[0]}, ${h + 0.25}, ${lay[1]})`);
          if (p[0] < 20 || p[0] > 730 || p[1] < 10 || p[1] > 300)
            console.log('     (out of the picture: no finger can tap it from here)');
          await t.click(...p);
          const got = await mode('held', 25);
          say(got, `${name}, ${what}, ${from}: a tap takes it again`, [lay, h, p.map(Math.round), await her()]);
          // (or the next edge has no mower to begin with)
          if (!got) {
            await t.ev(`__p.placeAt(${lay})`);
            await t.sleep(500);
            await t.ev(`__p.toyDo('maaier', 'tap')`);
            await mode('held', 5);
          }
        }
      }
    }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
