// The maypole in the fair's garden: how it stands in the ordinary picture, and the dance as a strip of pictures (tmp-shots/may-*.jpg).
// PARTS=idle,gum (the full cheeks),dance,near (every step of the first laps),leave (away in the middle),knot; WHO=fenna: the other sister (node cdp.mjs tests/t-maypole.mjs)
import { film } from './film.mjs';
const W = 750,
  H = 313,
  O = [155.05, 53.53];
export default async t => {
  const js = async e => JSON.parse(await t.ev(`JSON.stringify(${e})`)),
    parts = (process.env.PARTS || 'idle,dance').split(','),
    toy = () => js(`__p.toy('kermismeiboom')`),
    until = async (f, secs) => {
      for (let i = 0; i < secs * 4; i++) {
        if (await f()) return true;
        await t.sleep(250);
      }
      return false;
    },
    say = (c, s) => console.log((c ? 'ok   ' : 'FAIL ') + s),
    tap = async (x, y, z) => t.click(...(await js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + z})`)));
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.info)').catch(() => false)); i++) await t.sleep(250);
  await t.sleep(1500);
  await t.ev(`__p.story('The fair: the star is hers, the sea is open')`);
  await t.sleep(3000);
  await t.ev(`document.getElementById('devbar').style.display = 'none'`);
  await t.ev(`__p.placeAt(${O[0] - 20.8}, ${O[1] + 25.6})`);
  await t.sleep(2500);
  if (process.env.WHO) {
    await t.click(640, 42);
    await t.sleep(2500);
  }
  if (parts.includes('idle')) await t.shot('tmp-shots/may-idle.png');
  if (parts.includes('gum')) {
    const [x, z] = (await toy()).at[1];
    await t.click(...(await js(`__p.screenOf(${x}, 0.4, ${z})`)));
    const strip = await film(t, { every: 0.5, n: 9, cols: 3, crop: [225, 0, 300, 313], scale: 1.6 });
    await strip.save('tmp-shots/may-gum.jpg');
  }
  if (['dance', 'near', 'leave'].some(p => parts.includes(p))) {
    await tap(-18.6, 1.2, 23.7);
    say(await until(async () => (await toy()).joined ?? (await toy()).dancing, 14), 'the dance begins');
  }
  if (parts.includes('near')) {
    const strip = await film(t, { every: +process.env.EVERY || 0.13, n: 48, cols: 6, crop: [255, 20, 240, 280], scale: +process.env.SCALE || 1.1 });
    await strip.save('tmp-shots/may-near.jpg');
  }
  if (parts.includes('leave')) {
    await until(async () => (await toy()).turn > 8, 20);
    const strip = await film(t, { every: 0.3, n: 28, cols: 6, crop: [225, 0, 300, 313], scale: 0.9 });
    await tap(-15.6, 0, 22.6);
    await strip.save('tmp-shots/may-leave.jpg');
    const s = await toy();
    say(!s.dancing && s.turn === 0, 'the dance is over and the braid undone: ' + JSON.stringify(s));
  }
  if (parts.includes('knot')) {
    // (the first child, the one on the right)
    const strip = await film(t, { every: 0.45, n: 24, cols: 6, crop: [225, 0, 300, 313], scale: 0.9 });
    const [x, z] = (await toy()).at[0];
    await t.click(...(await js(`__p.screenOf(${x}, 0.4, ${z})`)));
    await strip.save('tmp-shots/may-knot.jpg');
    say((await toy()).knots > 0, 'the ribbons in a bow, and out of it');
  }
  if (parts.includes('dance')) {
    const strip = await film(t, { every: +process.env.EVERY || 0.9, n: +process.env.N || 32, cols: 4, crop: [225, 0, 300, 313], scale: 1.2 });
    await until(async () => (await toy()).still || (await toy()).rounds > 0, 40);
    await t.sleep(900);
    await t.shot('tmp-shots/may-woven.png');
    say(await until(async () => (await toy()).rounds > 0, 60), 'and ends');
    await t.sleep(600);
    await t.shot('tmp-shots/may-end.png');
    await strip.save('tmp-shots/may-dance.jpg');
  }
};
