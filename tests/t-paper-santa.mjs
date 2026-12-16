export default async function (t) {
  (await import('node:fs')).mkdirSync('tmp-shots', { recursive: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/paper/?set=sneeuw');
  async function until(expr, seconds = 10) {
    for (let i=0; i<seconds*5; i++) {
      if (await t.ev(expr) === true) return;
      await t.sleep(200);
    }
    throw Error(expr + ' ' + JSON.stringify(await t.ev('[__p.gear().santaQuest,__p.toy("slee"),__p.info().set]')));
  }
  await until('!!window.__p', 30);
  async function tap(place, name) {
    await t.ev(`__p.placeAt(...__p.places('sneeuw').${place})`);
    await t.sleep(600);
    await t.ev(`__p.tap('${name}')`);
  }
  await tap('santa','slee');
  await until('__p.gear().santaQuest === "search" && !__p.toy("slee").on');
  await t.sleep(950);
  await t.shot('tmp-shots/santa-clue.png');
  await tap('igloos','pinguin');
  await until('!__p.toy("kerstman").revealed');
  await t.sleep(1000);
  await t.shot('tmp-shots/santa-search.png');
  await t.ev('__p.tap("pinguinkuiken")');
  await until('__p.toy("kerstman").revealed');
  await t.sleep(900);
  await t.shot('tmp-shots/santa-nose.png');
  await t.ev('__p.tap("rode-neus")');
  await until('__p.gear().santaQuest === "ready"');
  await tap('sleigh','slee');
  await until('__p.toy("slee").mode === "fly"');
  await t.sleep(4500);
  await t.shot('tmp-shots/santa-flight.png');
  await until('__p.toy("slee").k >= .74', 30);
  await t.shot('tmp-shots/santa-drop.png');
  await until('__p.gear().santaQuest === "delivered" ', 45);
  await until('__p.toy("slee").mode === "fly"');
  await t.shot('tmp-shots/santa-door.png');
  await until('__p.toy("slee").mode === "away" && __p.toy("slee").land[1] > 0');
  await t.sleep(1700);
  await t.shot('tmp-shots/santa-home.png');
  await t.ev('__p.walkTo(1,-5.9)');
  await t.sleep(4800);
  await t.click(...await t.ev('__p.screen("kerstpak-cadeau")'));
  await until('__p.doll().wear.dress === "kerstpak"');
  await t.sleep(1000);
  await t.shot('tmp-shots/santa-suit.png');
  console.log('ok Santa quest');
}
