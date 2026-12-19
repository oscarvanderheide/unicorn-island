// The bear's big green gumball rolling out of the machine and lying beside it, shot at 750 x 313 as it goes, with how
// high it stands against the ground under it (Oscar, 2026-12-19: "when i get green ball out of the gumball machine, it
// sort of enters into the ground which is weird"). Shots: tmp-shots/gumrest-<n>.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1200);
  await t.ev(`__p.story('Candy island: the town, the doors open')`);
  await t.sleep(3500);
  const P = await t.ev(`__p.places('regenboog')`);
  await t.ev(`__p.placeAt(${P.gumball[0] + 1.6}, ${P.gumball[1] + 0.8})`);
  await t.sleep(2500);
  // (the disc's lowest point against the ground under it: the big one's disc middle is its pose's origin, radius 0.325 of
  // its card, scaled 2.5; a small one's card hangs from its middle, radius 21/56 of its card)
  const probe = `(()=>{const out=[];for(const f of __p.dbg.figures){if(!f.g.visible)continue;
    const big=f.name==='groenekauwgom';if(!big&&!/^kauwgom\\d/.test(f.name))continue;
    f.g.updateWorldMatrix(true,true);const c=f.pose.localToWorld(new f.g.position.constructor(0,big?0:0,0));
    if(!big){c.copy(f.mesh.localToWorld(new f.g.position.constructor(0,f.H/2,0)))}
    const r=big?0.325*f.H*2.5:(21/56)*f.H, g=(__p.ground(f.x,f.z)||{h:0}).h;
    out.push(f.name+' frame '+f.frame+' gap '+(c.y-r-g).toFixed(3)+' rot '+f.g.rotation.z.toFixed(2))}return out.join(' | ')})()`;
  await t.ev(`__p.tap ? 0 : 0`);
  const p = await t.ev(`__p.screenOf('kauwgomautomaat')`);
  await t.click(p[0], p[1]);
  for (let i = 0; i < 18; i++) {
    await t.sleep(i < 2 ? 350 : 110);
    console.log(i, JSON.stringify(await t.ev(probe)));
    await t.shot(`tmp-shots/gumrest-${i}.png`);
  }
  await t.sleep(1500);
  console.log('rest', JSON.stringify(await t.ev(probe)), JSON.stringify((await t.ev(`__p.toy('taartlift')`)).ball));
  await t.shot('tmp-shots/gumrest-out.png');
  // three more turns: small ones of other colours, which roll off and lie about
  for (let i = 0; i < 3; i++) {
    for (let k = 0; k < 40 && (await t.ev('__p.info().playing')); k++) await t.sleep(250);
    await t.sleep(400);
    const q = await t.ev(`__p.screenOf('kauwgomautomaat')`);
    await t.click(q[0], q[1]);
    await t.sleep(1200);
    console.log('turn', i, JSON.stringify(await t.ev(probe)));
  }
  await t.sleep(3000);
  console.log('lying', JSON.stringify(await t.ev(probe)));
  await t.shot('tmp-shots/gumrest-small.png');
}
