// Cuts the egg and its nest for the title again (nest.html next to this) into game/title/*.webp; needs cwebp:
//   ROOD=0 node cdp.mjs tests/tools/title/bake.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
export default async function (t) {
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/tests/tools/title/nest.html`);
  for (let i = 0; i < 40 && (await t.ev('!!window.out')) !== true; i++) await t.sleep(250);
  console.log('egg', JSON.stringify(await t.ev('window.size')));
  fs.mkdirSync('game/title', { recursive: true });
  for (const k of await t.ev('Object.keys(window.out)')) {
    const png = `tmp-shots/title-${k}.png`;
    fs.writeFileSync(png, Buffer.from((await t.ev(`window.out['${k}']`)).split(',')[1], 'base64'));
    execFileSync('cwebp', ['-quiet', '-q', '84', png, '-o', `game/title/${k}.webp`]);
    console.log(k, fs.statSync(`game/title/${k}.webp`).size);
  }
}
