// The sketches of docs/islands/wei-cave/sketch.html as pictures: tmp-shots/cave-<name>.jpg (it needs tmp-shots/spot-clean.png of tests/t-wei-cavespot2.mjs)
import { writeFileSync } from 'node:fs';
export default async function (t) {
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/docs/islands/wei-cave/sketch.html`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__ready')); i++) await t.sleep(250);
  console.log('bad', await t.ev('window.__bad || ""'));
  for (const n of ['mouth', 'drawings', 'bones', 'stones']) {
    const d = await t.ev(`document.getElementById('${n}')?.toDataURL('image/jpeg', 0.92) || ''`);
    if (d) writeFileSync(`tmp-shots/cave-${n}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
  }
}
