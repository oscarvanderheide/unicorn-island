// node cdp.mjs tests/t-paper-seats.mjs: the contact sheets of where animals sit on each other (seats.js).
// MODE=kinds|pairs|both (both by default); the pictures go to tmp-shots/seats-<mode>.png
import fs from 'node:fs';

export default async function (t) {
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/paper/?test&set=bos');
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  const modes = process.env.MODE && process.env.MODE !== 'both' ? [process.env.MODE] : ['kinds', 'pairs'];
  const kinds = process.env.KINDS ? process.env.KINDS.split(',') : await t.ev('__p.seatKinds()');
  console.log('kinds', kinds.join(' '));
  fs.mkdirSync('tmp-shots', { recursive: true });
  const save = (name, url) => {
    fs.writeFileSync('tmp-shots/' + name + '.png', Buffer.from(url.split(',')[1], 'base64'));
    console.log('sheet tmp-shots/' + name + '.png');
  };
  for (const m of modes)
    if (m === 'kinds')
      for (let i = 0; i < kinds.length; i += 5)
        save('seats-kinds-' + i / 5, await t.ev(`__p.seatSheet('kinds', ${JSON.stringify(kinds.slice(i, i + 5))})`));
    else save('seats-pairs', await t.ev(`__p.seatSheet('pairs', ${JSON.stringify(kinds)})`));
}
