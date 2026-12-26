// The draft of the wider garden and the island's edge: shapes and places to copy, not game code. Needs ../regenboog-street/draft-kit.js and the helpers of draft-scenes.js
// (Q, put, flat, box, arc, el, lantern, pool, pots). `Park2` the garden, `swings` the swing ride, `port` a gate, `Edge` the promenade, railing, reeds. `Park` is an older try.
/* ---------- the garden as a theme park: one ring path, a gate for every ride ---------- */
const GX=-19.8, GZ=15.0;
const ICON={
  wheel:q=>{ put(q,circlePts(0.4,3,28),'#d9546a',0.05); put(q,circlePts(0.31,3,28),CREAM,0.08); for(let i=0;i<4;i++) put(q,box(-0.36,-0.022,0.36,0.022),'#4f7fc0',0.11,0,0,0.02).rotation.z=i*Math.PI/4; for(let i=0;i<8;i++){const a=i/8*TAU; put(q,circlePts(0.095,3,10),[ROSE,GOLD,MINT,SKY,LILAC,ORANGE,ROSE,MINT][i],0.14,Math.sin(a)*0.37,Math.cos(a)*0.37,0.03);} },
  cart:q=>{ put(q,[[-0.44,-0.36],[-0.2,-0.3],[0.12,-0.06],[0.4,0.22],[0.46,0.16],[0.16,-0.14],[-0.18,-0.38],[-0.44,-0.44]].reverse(),'#a98be0',0.05); const c=Q(q,-0.02,0.06,0.08,0,0.72); put(c,[[-0.3,-0.1],[0.3,-0.1],[0.34,0.2],[-0.24,0.16]],'#d9546a'); for(const x of [-0.17,0.17]) put(c,circlePts(0.09,3,12),GOLD,0.06,-0.12,x,0.03); },
  cup:q=>{ put(q,[[-0.34,0.2],[-0.24,-0.24],[0.2,-0.24],[0.3,0.2]],SKY,0.06); put(q,el(-0.02,0.2,0.32,0.085),'#c98a4e',0.1); for(const [x,y] of [[-0.16,0],[0.06,-0.08],[0.16,0.06],[-0.08,-0.14]]) put(q,circlePts(0.045,3,9),CREAM,0.1,y,x,0.02); put(q,ring(0.3,0.0,0.08,0.15,-1.6,1.6,14),SKY,0.05); put(q,el(-0.02,-0.29,0.4,0.07),CREAM,0.05); },
  balls:q=>{ [[-0.24,-0.18],[0.05,-0.22],[0.3,-0.14],[-0.1,0.06],[0.2,0.1],[0.02,0.3]].forEach(([x,y],i)=>put(q,circlePts(0.17,5+i,16),[ROSE,GOLD,MINT,SKY,LILAC,ORANGE][i],0.06+i*0.02,y,x,0.04)); },
  boat:q=>{ put(q,[[-0.4,-0.08],[0.4,-0.08],[0.26,-0.3],[-0.26,-0.3]].reverse(),'#6aa9dd',0.07); put(q,box(-0.02,-0.08,0.02,0.42),WOOD,0.05); put(q,[[0.04,0.0],[0.32,0.0],[0.04,0.4]],ROSE,0.07); put(q,[[-0.04,0.02],[-0.26,0.02],[-0.04,0.34]],GOLD,0.07); put(q,[[-0.44,-0.3],[-0.22,-0.24],[0,-0.3],[0.22,-0.24],[0.44,-0.3],[0.38,-0.42],[-0.38,-0.42]].reverse(),'#8fd0e0',0.1); } };
/** a gate: two striped posts, a bow, and a round sign with a picture of the ride */
const port=(g,x,z,rot,w,h,c,c2,icon,s=1)=>{ const q=Q(g,x,0.03,z,rot);
  for(const e of [-1,1]){ const p=Q(q,e*w/2,0,0); put(p,box(-0.2,0,0.2,0.22),CREAM,0,0,0,0.4); for(let i=0,n=Math.round(h/0.34);i<n;i++) put(p,box(-0.12,0,0.12,h/n),i%2?CREAM:c,0,0.2+i*h/n,0,0.24); put(p,circlePts(0.2,4,14),GOLD,0.02,h+0.36,0,0.2,LITW()); }
  const top=u=>h-0.05+Math.sin(u*Math.PI)*0.45, B=[]; for(let i=0;i<=16;i++)B.push([-w/2+w*i/16,top(i/16)]); put(q,B.concat(B.slice().reverse().map(([a,b])=>[a,b+0.42])),c,0.05,0,0,0.12);
  for(let i=0;i<7;i++){ const u=(i+0.5)/7; if(Math.abs(u-0.5)<0.16) continue; put(q,circlePts(0.08,3,10),'#fff0b8',0.14,top(u)+0.21,-w/2+w*u,0.04,LITW()); }
  const d=Q(q,0,h+0.72,0.14,0,0,s); put(d,circlePts(0.68,7,36),c2,0,0,0,0.1); put(d,circlePts(0.58,7,36),'#fffaf0',0.05,0,0,0.06,paper('#fffaf0',{extra:{emissive:'#ffe9c0',emissiveIntensity:0.35}})); ICON[icon](Q(d,0,0,0.06,0,0,1.12)); return q; };
/** a low white fence along a line of points */
const pickets=(g,pts,c=CREAM,h=0.5)=>{ for(let i=0;i+1<pts.length;i++){ const [a,b]=pts[i],[e,f]=pts[i+1],l=Math.hypot(e-a,f-b),r=Math.atan2(-(f-b),e-a),q=Q(g,(a+e)/2,0.02,(b+f)/2,r); put(q,box(-l/2,0,l/2,0.07),c,0,h*0.55,0,0.05); for(let k=0,n=Math.max(1,Math.round(l/0.3));k<n;k++){ const x=-l/2+l*(k+0.5)/n; put(q,[[-0.08,0],[0.08,0],[0.08,h-0.08],[0,h+0.04],[-0.08,h-0.08]],c,0.05,0,x,0.05);} } };
const onRing=(r,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n; return [GX+Math.cos(a)*r,GZ+Math.sin(a)*r];});
const deg=Math.PI/180;
const strip=(g,pts,w,y,c)=>{ const L=[],Rr=[]; pts.forEach(([x,z],i)=>{ const [a,b]=pts[Math.max(0,i-1)],[e,f]=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(e-a,f-b)||1,nx=-(f-b)/l*w/2,nz=(e-a)/l*w/2; L.push([x+nx,z+nz]); Rr.unshift([x-nx,z-nz]); }); flat(g,L.concat(Rr).reverse(),y,c,0.02); };
const bez=(a,b,c,n=14)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t; return [u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]];});
export function Park(g){
  const EDGE='#fbe3c8', PAVE='#eeb09f', STONE='#f6cbb6';
  // the ways: one ring, and a short branch to every gate
  const br=[[bez([-14.3,17],[-15.4,17],[-16.2,16.4]),1.9],[bez([-23.0,18.2],[-26,18.4],[-31.2,20.0]),1.6],[[[-22.0,11.6],[-22.0,10.5]],1.7],[[[-23.6,15.2],[-25.4,15.2]],1.7],[bez([-22.2,18.4],[-22.7,19],[-22.9,19.7]),1.7]];
  for(const [p,w] of br) strip(g,p,w+0.3,0.026,EDGE); flat(g,ring(GX,GZ,2.75,5.05,0,TAU,72),0.027,EDGE,0.02);
  for(const [p,w] of br) strip(g,p,w,0.034,PAVE); flat(g,ring(GX,GZ,2.95,4.88,0,TAU,72),0.035,PAVE,0.02);
  const R=rng(9); for(let i=0;i<64;i++){ const a=R()*TAU,r=3.2+R()*1.45; flat(g,blob(GX+Math.cos(a)*r,GZ+Math.sin(a)*r,0.17+R()*0.17,0.13+R()*0.1,i+3,10,0.08),0.041,i%3?STONE:'#e59a92',0.01); }
  for(let i=0;i<14;i++){ const [x,z]=br[1][0][1+i%13]; flat(g,blob(x,z+(R()-0.5)*1.0,0.2,0.14,i+9,10,0.08),0.04,STONE,0.01); }
  // the gates
  port(g,-15.7,16.75,0.75,2.3,2.5,'#7fcabb','#d9546a','wheel',0.001).visible=false;
  port(g,-22.0,10.75,0,1.9,2.0,'#4f7fc0',GOLD,'wheel');
  port(g,-25.35,15.1,1.0,1.9,2.0,'#a98be0',ROSE,'cart');
  port(g,-22.75,19.35,-0.5,1.8,1.7,'#d9546a',MINT,'balls');
  port(g,-29.7,19.75,0.7,1.8,2.0,'#4f8fb8',GOLD,'boat');
  port(g,-17.2,16.75,0.5,1.5,1.6,'#7b62c4',SKY,'cup',0.9);
  // a low fence round the cups with one way in; and along the outside of the ring, between the gates
  pickets(g,onRing(2.92,52*deg,374*deg,26));
   pickets(g,onRing(5.1,-160*deg,-128*deg,4)); 
  // lamps, flower tubs, strings of flags from lamp to lamp
  const L=[[-15.0,15.0],[-25.0,17.0],[-24.4,11.8],[-17.5,10.6],[-28.2,17.2]]; for(const [x,z] of L){ lantern(g,x,z); pool(g,x,0.05,z+0.2,1.9,'#ffb84e',0.6); }
  lamps(g,[-17.5,2.7,10.6],[-15.0,2.7,15.0],9,0.4,true); lamps(g,[-24.4,2.7,11.8],[-17.5,2.7,10.6],15,0.5,true);
  pots(g,[[-23.3,10.7,GOLD],[-20.8,10.6,LILAC],[-25.0,13.6,ROSE],[-30.0,18.4,GOLD],[-16.6,18.9,LILAC]]);
  // the maypole's own round lawn with flowers
  for(let i=0;i<22;i++){ const a=i/22*TAU; const f=Q(g,-17.6+Math.cos(a)*1.75,0.02,21.7+Math.sin(a)*1.45); put(f,box(-0.015,0,0.015,0.2),'#5f9e6b',0,0,0,0.02); put(f,circlePts(0.1,5+i,9),[ROSE,GOLD,CREAM,LILAC][i%4],0.02,0.26,0,0.03); }
  // people: this is why it lives
  guest(g,'g02',1.1,-23.7,0.05,16.6,1); popcorn(g,-15.7,0.05,11.3,-0.3); }

/* ---------- the wider garden, with the swing ride ---------- */
const NX=-23.8,NZ=15.2, SWX=-18.7,SWZ=8.8;
/** the swing ride: a striped tower, a round roof with a scalloped rim, chairs on long strings that fly out */
export const swings=(g,x,z,fly=0.5,turn=0.3)=>{ const q=Q(g,x,0,z), H=3.7, RR=1.75, N=8;
  flat(q,circlePts(2.35,5,48),0.2,'#fbe3c8',0.18); flat(q,circlePts(2.1,5,48),0.22,MINT,0.02);
  for(let i=0;i<16;i++){ const a=i/16*TAU; const b=Q(q,Math.cos(a)*2.33,0.1,Math.sin(a)*2.33,-a+Math.PI/2); put(b,circlePts(0.07,3,9),'#fff0b8',0,0,0,0.04,LITW()); }
  const cols=[ROSE,CREAM]; for(let i=0;i<8;i++){ const a0=i/8*TAU,a1=(i+1)/8*TAU, m=new THREE.Mesh(new THREE.CylinderGeometry(0.36,0.52,H-0.2,4,1,false,a0,a1-a0),paper(cols[i%2])); m.position.y=0.2+(H-0.2)/2; m.castShadow=true; q.add(m); }
  // roof
  for(let i=0;i<16;i++){ const a0=i/16*TAU+turn,a1=TAU/16, c=[GOLD,CREAM,ROSE,CREAM][i%4], m=new THREE.Mesh(new THREE.CylinderGeometry(0.12,RR+0.2,0.95,3,1,false,a0,a1),paper(c)); m.material.side=THREE.DoubleSide; m.position.y=H+0.75; m.castShadow=true; q.add(m);
    const am=a0+a1/2, s=Q(q,Math.sin(am)*(RR+0.2),H+0.28,Math.cos(am)*(RR+0.2),am); put(s,arc(0,0,0.36,Math.PI,TAU,10),[ROSE,GOLD][i%2],0.02,0,0,0.05); put(s,circlePts(0.07,3,9),'#fff0b8',0.07,0.02,0,0.03,LITW()); }
  const u=new THREE.Mesh(new THREE.CylinderGeometry(RR+0.18,RR+0.18,0.06,40),paper('#f7b9c8')); u.position.y=H+0.27; q.add(u);
  put(q,circlePts(0.24,4,16),GOLD,0,H+1.4,0,0.2,LITW());
  const who=['g01','g04','g02',null,'g03',null,'g12',null], out=fly; for(let i=0;i<N;i++){ const a=i/N*TAU+turn, r0=RR-0.15, L=2.0, r1=r0+Math.sin(out)*L, y1=H+0.25-Math.cos(out)*L, A=new THREE.Vector3(Math.sin(a)*r0,H+0.25,Math.cos(a)*r0), B=new THREE.Vector3(Math.sin(a)*r1,y1,Math.cos(a)*r1);
    for(const e of [-0.2,0.2]){ const d=new THREE.Vector3(Math.cos(a)*e,0,-Math.sin(a)*e), p=A.clone().add(d.clone().multiplyScalar(0.5)), k=B.clone().add(d), m=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,p.distanceTo(k),5),paper(CREAM)); m.position.copy(p).add(k).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),p.clone().sub(k).normalize()); q.add(m); }
    const s=Q(q,B.x,B.y,B.z,a); const c=[ROSE,SKY,GOLD,MINT,LILAC,ORANGE,ROSE,SKY][i]; const sb=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.07,0.34),paper(c)); sb.castShadow=true; s.add(sb); const bk=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.34,0.06),paper(c)); bk.position.set(0,0.18,-0.16); s.add(bk);
    if(who[i]&&K.tex[who[i]]){ const w=Q(q,B.x,B.y-0.12,B.z); guest(w,who[i],0.8,0,0,0,Math.cos(a)>0?1:-1); } }
  return q; };
ICON.swing=q=>{ put(q,box(-0.035,-0.36,0.035,0.2),CREAM,0.04); put(q,[[-0.36,0.16],[0.36,0.16],[0,0.44]],ROSE,0.07); for(const [x,b] of [[-0.3,-0.46],[-0.12,-0.2],[0.12,0.2],[0.3,0.46]]){ const l=Q(q,x,0.16,0.09,0,b); put(l,box(-0.014,-0.36,0.014,0),PLUM,0,0,0,0.02); put(l,box(-0.08,-0.44,0.08,-0.34),[GOLD,MINT,SKY,LILAC][Math.round((x+0.3)*5)%4],0.02,0,0,0.03);} };
const nRing=(r,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n; return [NX+Math.cos(a)*r,NZ+Math.sin(a)*r];});
export function Park2(g){ const EDGE='#fbe3c8', PAVE='#eeb09f', STONE='#f6cbb6', RI=3.35, RO=5.25;
  const br=[[[[-14.3,17],[-16.4,17],[-19.2,16.8]],1.9],[bez([-28.0,17.6],[-31.5,19.4],[-37.3,20.0]),1.6],[[[-28.0,12.6],[-28.0,10.5]],1.6],[[[-28.6,15.2],[-31.2,15.2]],1.6],[bez([-26.8,18.9],[-27.3,19.6],[-27.6,20.4]),1.6],[[[-20.4,12.2],[-19.6,11.0]],1.6]];
  for(const [p,w] of br) strip(g,p,w+0.3,0.026,EDGE); flat(g,ring(NX,NZ,RI-0.18,RO+0.17,0,TAU,72),0.027,EDGE,0.02);
  for(const [p,w] of br) strip(g,p,w,0.034,PAVE); flat(g,ring(NX,NZ,RI,RO,0,TAU,72),0.035,PAVE,0.02);
  const R=rng(9); for(let i=0;i<70;i++){ const a=R()*TAU,r=RI+0.25+R()*(RO-RI-0.5); flat(g,blob(NX+Math.cos(a)*r,NZ+Math.sin(a)*r,0.17+R()*0.17,0.13+R()*0.1,i+3,10,0.08),0.041,i%3?STONE:'#e59a92',0.01); }
  for(let i=0;i<13;i++){ const [x,z]=br[1][0][1+i%13]; flat(g,blob(x,z+(R()-0.5)*1.0,0.2,0.14,i+9,10,0.08),0.04,STONE,0.01); }
  swings(g,SWX,SWZ);
  port(g,-19.55,11.1,0.45,1.7,1.7,'#e8798f',MINT,'swing',0.95);
  port(g,-28.0,10.75,0,1.9,2.0,'#4f7fc0',GOLD,'wheel');
  port(g,-31.3,15.1,1.0,1.9,2.0,'#a98be0',ROSE,'cart');
  port(g,-27.5,20.15,-0.4,1.8,1.7,'#d9546a',MINT,'balls');
  port(g,-40.15,20.0,0.85,1.7,1.9,'#4f8fb8',GOLD,'boat');
  port(g,-21.6,17.3,0.5,1.5,1.6,'#7b62c4',SKY,'cup',0.9);
  pickets(g,nRing(2.98,58*deg,378*deg,26));
  const L=[[-17.6,15.2],[-30.9,17.0],[-31.0,11.9],[-24.7,8.8]]; for(const [x,z] of L){ lantern(g,x,z); pool(g,x,0.05,z+0.2,1.9,'#ffb84e',0.6); }
  lamps(g,[-31.0,2.7,11.9],[-24.7,2.7,8.8],15,0.5,true);
  pots(g,[[-29.4,10.7,GOLD],[-26.7,10.6,LILAC],[-31.0,13.5,ROSE],[-15.2,18.5,ROSE]]);
  for(let i=0;i<22;i++){ const a=i/22*TAU; const f=Q(g,-15.9+Math.cos(a)*1.5,0.02,13.1+Math.sin(a)*1.4); put(f,box(-0.015,0,0.015,0.2),'#5f9e6b',0,0,0,0.02); put(f,circlePts(0.1,5+i,9),[ROSE,GOLD,CREAM,LILAC][i%4],0.02,0.26,0,0.03); }
  guest(g,'g02',1.1,-28.6,0.05,16.9,1); popcorn(g,-23.2,0.05,8.9,0.1); guest(g,"g03",1.25,-21.9,0.05,9.6,1); }

/* ---------- the edge of the island: a promenade over the water, a railing all round the fair, reeds and rocks round the jungle ---------- */
import { regenboogLand } from './lands.js';
const walkPts=(pts,step)=>{ const o=[]; let left=0; for(let i=0;i+1<pts.length;i++){ const [a,b]=pts[i],[e,f]=pts[i+1],l=Math.hypot(e-a,f-b); let d=left; for(;d<l;d+=step) o.push([a+(e-a)*d/l,b+(f-b)*d/l]); left=d-l; } o.push(pts[pts.length-1]); return o; };
/** a white railing with a red hand rail: posts with a ball on top, thin bars between */
export const railing=(g,pts,y=0,step=1.5,flags=0)=>{ const P=walkPts(pts,step); P.forEach(([x,z],i)=>{ const p=Q(g,x,y,z); put(p,box(-0.07,0,0.07,0.78),CREAM,0,0,0,0.14); put(p,circlePts(0.12,4,12),GOLD,0,0.86,0,0.16);
  if(i+1<P.length){ const [e,f]=P[i+1],l=Math.hypot(e-x,f-z),q=Q(g,(x+e)/2,y,(z+f)/2,Math.atan2(-(f-z),e-x)); put(q,box(-l/2,0.62,l/2,0.72),ROSE,0,0,0,0.1); put(q,box(-l/2,0.14,l/2,0.2),CREAM,0,0,0,0.06); const n=Math.round(l/0.26); for(let k=1;k<n;k++) put(q,box(-0.022,0.18,0.022,0.64),CREAM,0,0,-l/2+l*k/n,0.04); } }); };
const bench=(g,x,z,r,c=SKY)=>{ const q=Q(g,x,0.05,z,r); for(const e of [-0.6,0.6]) put(q,box(-0.05,0,0.05,0.34),PLUM,0,0,e,0.36); const s=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.07,0.42),paper(c)); s.position.y=0.37; s.castShadow=s.receiveShadow=true; q.add(s); for(let i=0;i<2;i++) put(q,box(-0.75,0,0.75,0.13),c,-0.2,0.5+i*0.19); };
const scope=(g,x,z,r)=>{ const q=Q(g,x,0.05,z,r); put(q,box(-0.07,0,0.07,0.75),PLUM,0,0,0,0.14); put(q,box(-0.24,0,0.24,0.08),PLUM,0,0,0,0.4); const m=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.2,0.75,16),paper(GOLD)); m.rotation.set(Math.PI/2-0.15,0,0); m.rotation.x=-Math.PI/2+0.2; m.position.set(0,0.92,0); m.castShadow=true; q.add(m); };
const reeds=(g,x,z,s,k)=>{ const q=Q(g,x,0,z,0,0,s); const R=rng(k+3); for(let i=0;i<7;i++){ const l=Q(q,(i-3)*0.13+R()*0.06,0,(i%3)*0.08,0,(3-i)*0.09+(R()-0.5)*0.1); const h=0.8+R()*0.55; put(l,[[-0.05,0],[0.05,0],[0.02,h],[-0.02,h]],['#5f9e6b','#7fb070','#4c8a56'][i%3],0,0,0,0.03); if(i%2) put(l,el(0,h,0.065,0.17,12),'#9a6a45',0.03,0,0,0.05); } };
const rock=(g,x,z,s,k)=>{ const q=Q(g,x,0,z,0,0,s); put(q,blob(0,0.18,0.62,0.4,k+40,16,0.12),'#a99fb4',0,0,0,0.3); put(q,blob(0.5,0.08,0.38,0.25,k+60,14,0.12),'#c0b7c9',0.2,0,0,0.24); };
export function Edge(g){ const PL=['#e0ab70','#d79c5f'], X0=-39.8,X1=-37.0;
  // the boardwalk: planks across, on posts; a round look-out at its north end
  for(let z=4.4,i=0;z<25.2;z+=0.42,i++) flat(g,box(X0,z,X1+(z>24?0.6:0),z+0.38),0.05,PL[i%2],0.08);
  flat(g,blob(-38.6,4.0,2.0,1.9,5,40,0),0.055,'#eab97f',0.09); flat(g,ring(-38.6,4.0,1.25,1.4,0,TAU,40),0.062,'#fbe3c8',0.02);
  for(const z of [5.5,9,12.5,16,22.8]) for(const x of [X0+0.15]){ const m=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,1.5,8),paper('#8d6a48')); m.position.set(x,-0.7,z); g.add(m); }
  // its railing on the water's side, open where the jetty goes out
  const round=[]; for(let i=0;i<=12;i++){ const a=(150-i*21)*Math.PI/180*1; round.push([-38.6+Math.cos(a)*1.95,4.0+Math.sin(a)*1.85*1]); }
  railing(g,[[X0+0.1,18.9],[X0+0.1,5.2],...arcXZ(-38.6,4.0,1.9,142,380,12)],0.05,1.5);
  railing(g,[[X0+0.1,21.1],[X0+0.1,25.1],[-37.2,25.2]],0.05,1.4);
  for(const [x,z] of [[X0+0.25,7.2],[X0+0.25,12.4],[X0+0.25,17.6],[X0+0.25,23.4]]){ lantern(g,x,z); pool(g,x+0.6,0.07,z,1.9,'#ffb84e',0.65); }
  lamps(g,[X0+0.25,2.7,7.2],[X0+0.25,2.7,12.4],11,0.5,true); lamps(g,[X0+0.25,2.7,12.4],[X0+0.25,2.7,17.6],11,0.5,true);
  bench(g,-37.5,10.4,-0.9,SKY); bench(g,-37.5,16.2,-0.9,LILAC); scope(g,-38.9,2.9,0.1);
  pots(g,[[-37.4,12.6,ROSE],[-37.6,22.9,GOLD]]);
  // the same railing round the rest of the fair, right on the edge
  const S0=regenboogLand().SAND; const inl=([x,z])=>{ const dx=-6-x,dz=14-z,l=Math.hypot(dx,dz); return [x+dx/l*0.45,z+dz/l*0.45]; };
  const top=S0.filter(([x,z])=>z<26.4&&!(x<-35.6&&z>3.2)&&!(x<-30&&z>19)).map(inl); const i0=top.findIndex(([x,z],i)=>i&&Math.hypot(x-top[i-1][0],z-top[i-1][1])>4); const run=i0>0?top.slice(i0).concat(top.slice(0,i0)):top; railing(g,run,0.02,1.7);
  // round the jungle: reeds and rocks in clumps, nobody walks there
  const low=S0.filter(([x,z])=>z>28.4); let k=0,acc=0; for(let i=1;i<low.length;i++){ const [x,z]=low[i],[a,b]=low[i-1]; const l=Math.hypot(x-a,z-b); if(l>4)continue; acc+=l; if(acc<0.62)continue; acc=0; k++; const [u,v]=((dx,dz)=>{const m=Math.hypot(dx,dz);return [x+dx/m*0.5,z+dz/m*0.5];})(-4-x,35-z); if(k%9===4||k%9===5) rock(g,u,v,0.8+(k%3)*0.2,k); else if(k%9!==8) reeds(g,u,v,z>41?0.62:1.05,k); } }
function arcXZ(cx,cz,r,a0,a1,n){ return Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180; return [cx+Math.cos(a)*r,cz+Math.sin(a)*r];}); }
