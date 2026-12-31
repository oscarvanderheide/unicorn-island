// a clean picture of the treehouse's room to sketch on (run with the girl and the squirrel hidden in set-boomhut.js)
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 3, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test&set=boomhut`);
  await t.sleep(5000);
  await t.ev(`(()=>{const s=document.createElement('style');s.textContent='body *{visibility:hidden!important} canvas:first-of-type,#c,canvas{visibility:visible!important}';document.head.append(s);})()`);
  await t.sleep(1500);
  await t.shot('tmp-shots/room-clean.png');
}
