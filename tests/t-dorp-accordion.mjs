// SPEED=1 so Web Audio and the game keep the same clock. DOG=1 brings her dog.
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const until = async (e, secs = 10) => {
    for (let i = 0; i < secs * 5; i++) {
      if (await t.ev(e)) return;
      await t.sleep(200);
    }
    throw Error('Timed out waiting for ' + e);
  };
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp&music`);
  await until("!!window.__p && !!__p.toy('muzikant')", 30);
  if (process.env.DOG) {
    await t.ev('__p.placeAt(10.3, 1.6)');
    await t.sleep(1500);
    await t.ev("__p.tap('hond')");
    await t.sleep(1000);
    await t.ev('__p.walkTo(3.6, -1.6)');
    await t.sleep(5000);
  } else await t.ev('__p.placeAt(3.6, -1.6)');
  await t.sleep(2000);
  const tap = async () => t.click(...await t.ev("(f => __p.point(f.x, 1, f.z))(__p.dbg.figures.find(f => f.name === 'muzikant'))"));
  const seated = "__p.toy('muzikant').dancing && __music().solo === 'accordion' && __music().loaded.includes('accordion') && __music().vol === 0";
  const back = "!__p.toy('muzikant').mode && !__music().solo && __music().playing === 'dorp' && __music().vol > 0.2";
  await tap();
  await until(seated);
  await t.sleep(1600);
  await t.shot('tmp-shots/accordion-dance.png');
  if (process.env.DOG) await until("__p.toy('dog').job === 'howl' && __p.toy('dog').frame === 3");
  await until("__p.toy('muzikant').mode === 'bow'", 34);
  await t.shot('tmp-shots/accordion-cap.png');
  await until(back);
  if (await t.ev("__p.toy('muzikant').plays !== 1")) throw Error('Unexpected repeat');
  console.log('ok   one solo, then the village returns');
  await tap();
  await until(seated);
  await t.ev("__p.keys(['a'])");
  await t.sleep(200);
  await t.ev('__p.keys([])');
  await until(back);
  console.log('ok   leaving early');
  await tap();
  await until(seated);
  for (let i = 0; i < 4; i++) {
    await tap();
    await t.sleep(600);
  }
  await until("__p.toy('muzikant').wheezes === 1");
  await until(back);
  console.log('ok   repeated taps finish without looping');
}
