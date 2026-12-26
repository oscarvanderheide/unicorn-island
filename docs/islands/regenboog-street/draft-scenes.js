import * as K from './_draft.js?v=VV';
import { THREE, blob, circlePts, rng, paper } from './kit.js';
const {put,flat,guest,cup,pot,bubbles,teacups,house,tower,lamps,pool,ring,cobble,popcorn}=K;
const TAU=Math.PI*2, ROSE='#e8798f',CREAM='#fff4e2',GOLD='#f0c04e',MINT='#7fcabb',SKY='#86bfe2',LILAC='#b79be3',ORANGE='#ee9a5c',LEAF='#9ccb7c',PLUM='#4a3550',WOOD='#b98a5c';
const box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const el=(cx,cy,rx,ry,n=20)=>Array.from({length:n},(_,i)=>[cx+Math.cos(i/n*TAU)*rx,cy+Math.sin(i/n*TAU)*ry]);
export const keeper=(kind,x=0,s=1,y=0.62,z=0.16)=>q=>{ const g=new THREE.Group(); g.position.set(x,y,z); g.scale.setScalar(s); q.add(g); const [fur,hat]={mouse:['#b9b4c4','#fff4e2'],mole:['#7d6a86','#e8798f'],fox:['#e2935a','#7fcabb'],cat:['#f0c98a','#8f77cf'],pig:['#f3b3b8','#86bfe2']}[kind];
  put(g,el(0,0.2,0.34,0.36),hat,0); for(const e of [-1,1]){ const ear=kind==='cat'||kind==='fox'?[[e*0.1,0.72],[e*0.34,0.66],[e*0.3,1.0]]:el(e*0.26,0.86,0.14,0.14); put(g,e<0&&!Array.isArray(ear[0])?ear:ear.slice().sort?ear:ear,fur,0.02);} put(g,el(0,0.62,0.32,0.29),fur,0.05); put(g,el(0,0.52,0.15,0.1),'#fff1e0',0.09,0,0,0.03); put(g,el(0,0.57,0.045,0.035,10),PLUM,0.12,0,0,0.03); for(const e of [-0.13,0.13]) put(g,el(e,0.68,0.035,0.045,10),'#33222e',0.1,0,0,0.03); for(const e of [-0.2,0.2]) put(g,el(e,0.57,0.05,0.035,10),'#f29aa6',0.09,0,0,0.02); put(g,box(-0.2,0.86,0.2,0.94),hat,0.08); put(g,el(0,1.02,0.2,0.13),hat,0.07); for(const e of [-1,1]) put(g,el(e*0.33,0.22,0.09,0.09,12),fur,0.2); };
const H=(g,x,y,z,rot,w,floors,wall,roof,trim,shape,extra={})=>house(g,{x,y,z,rot,w,floors,wall,roof,trim,shape,...extra});

/* ---------- B: the steps ---------- */
export function B(g){
  const cx=-3, cz=19.6, UP=1.8, N=5;
  // lower floor
  flat(g,box(-13.6,4.6,8,26.5),0.05,'#a8697a',0.03); flat(g,blob(cx,cz+0.4,7.3,6.4,812,64,0.01),0.07,'#f3c8b4'); flat(g,blob(cx,cz+0.4,6.9,6.05,813,64,0.01),0.08,'#eeb09f'); flat(g,blob(cx,cz+0.4,3.1,2.7,815,48,0.01),0.09,'#fbe3c8'); 
  for(let i=0;i<16;i++){const a=i/16*TAU; flat(g,[[cx+Math.cos(a-0.05)*3.4,cz+0.4+Math.sin(a-0.05)*3.0],[cx+Math.cos(a+0.05)*3.4,cz+0.4+Math.sin(a+0.05)*3.0],[cx+Math.cos(a)*5.9,cz+0.4+Math.sin(a)*5.2]],0.088,i%2?'#f7d2ae':'#e59a92',0.012);}
  // round tiers, like a little theatre, open to the south
  const clip=o=>o.map(([x,z])=>[Math.max(-12.8,Math.min(6.9,x)),Math.max(4.7,z)]); const A0=Math.PI*1.0+0.5, A1=TAU-0.5, R0=5.6, D=0.78;
  for(let i=0;i<N;i++){ const top=UP*(i+1)/N, r=R0+i*D; flat(g,clip(ring(cx,cz,r,15,A0,A1,56)),top,['#fbe6cc','#f6cdb6','#fbe6cc','#f6cdb6','#fbe6cc'][i],UP/N); if(!K.W) flat(g,ring(cx,cz,r+0.0,r+0.09,A0,A1,56),top+0.012,'#e8798f',0.02); }
  // centre stair with a runner
  for(let i=0;i<N;i++){ flat(g,box(cx-0.95,cz-(R0+i*D)-D-0.05,cx+0.95,cz-(R0+i*D)+0.12),UP*(i+1)/N+0.03,'#c65a86',0.05); }
  // terrace floor
  flat(g,box(-12.6,4.8,6.9,cz-R0-N*D+0.2),UP+0.012,'#f6d9c4',0.02);
  // the landmark and the houses, close together, on the terrace
  tower(g,cx,UP,5.4,0.98);
  H(g,-6.35,UP,5.9,0.12,2.7,3,'#cdb7ee','#7b62c4',ROSE,'gable'); H(g,-8.9,UP,6.9,0.35,2.6,2,'#f8d68a','#dd7d3e',MINT,'step',{keeper:keeper('mouse')}); H(g,-11.0,UP,8.9,0.7,2.6,3,'#a9dccb','#3f9c8b',ORANGE,'mans');
  H(g,0.35,UP,5.9,-0.12,2.7,3,'#a9dccb','#3f9c8b',ORANGE,'step'); H(g,2.9,UP,6.9,-0.35,2.6,2,'#f7b99a','#cc4f55',SKY,'mans',{keeper:keeper('mole')}); H(g,5.0,UP,8.9,-0.7,2.6,3,'#b5d2ee','#4a7cb8',GOLD,'gable');
  // beside the tiers, down below: two gate houses, with the way to the garden and to the workshop under them
  gate(g,-9.9,0,17.9,0.72,'#f3b9c6','#b84d7c','garden'); gate(g,3.9,0,17.9,-0.72,'#f8d68a','#dd7d3e','work');
  H(g,-10.6,0,21.6,1.0,2.5,2,'#b5d2ee','#4a7cb8',GOLD,'gable',{keeper:keeper('cat')}); H(g,4.6,0,21.6,-1.0,2.5,2,'#cdb7ee','#7b62c4',ROSE,'mans',{keeper:keeper('pig')});
  teacups(g,cx,UP,10.3,0.86);
  lamps(g,[-10.2,5.4,17],[cx,8.6,6.2],11,1.0); lamps(g,[4.2,5.4,17],[cx,8.6,6.2],11,1.0); if(!g.userData.party) lamps(g,[-10.8,4.9,20.4],[4.8,4.9,20.4],16,0.95); else lamps(g,[-10.4,6.3,18.6],[4.4,6.3,18.6],16,0.8);
  pool(g,cx,0.1,cz,5.5,'#ffbf62',0.42); pool(g,cx,UP+0.02,10.4,4.5,'#ffbf62',0.35); pool(g,-9,UP+0.02,8.3,2,'#ffb040',0.5); pool(g,3,UP+0.02,8.3,2,'#ffb040',0.5); pool(g,-10.2,0.08,20.4,2.2,'#ffb040',0.5); pool(g,4.2,0.08,20.4,2.2,'#ffb040',0.5);
}
export function gate(g,x,y,z,rot,wall,roof,to){ const q=new THREE.Group(); q.position.set(x,y,z); q.rotation.y=rot; g.add(q);
  const hole=[[-0.85,0],[0.85,0],[0.85,1.5],[0.6,2.0],[0,2.25],[-0.6,2.0],[-0.85,1.5]];
  put(q,[[-1.5,0],[-0.85,0],[-0.85,1.5],[-0.6,2.0],[0,2.25],[0.6,2.0],[0.85,1.5],[0.85,0],[1.5,0],[1.5,3.9],[-1.5,3.9]],wall,0,0,0,0.5);
  put(q,hole,to==='work'?'#ffca62':'#2f6f86',-0.55,0,0,0.04,paper(to==='work'?'#ffca62':'#2f6f86',{extra:{emissive:to==='work'?'#ffa62e':'#2f8fb0',emissiveIntensity:0.55}}));
  if(!K.W){ if(to==='garden'){ const R=rng(5); for(let i=0;i<26;i++){const a=i/25*Math.PI; put(q,el(Math.cos(a)*1.1+(R()-0.5)*0.2,1.35+Math.sin(a)*1.15,0.24,0.18,10),['#5fa56a','#7dbb74','#4a8f63'][i%3],0.3+R()*0.08,0,0,0.04);} for(let i=0;i<7;i++){const a=(i+0.5)/7*Math.PI; put(q,el(Math.cos(a)*1.1,1.35+Math.sin(a)*1.15,0.12,0.12,8),[ROSE,CREAM,LILAC][i%3],0.44,0,0,0.04);} for(let i=0;i<8;i++) put(q,box(-0.03,-0.5-R()*0.6,0.03,0),'#7dbb74',0.1,2.15-Math.abs(i-3.5)*0.1,-0.7+i*0.2,0.03); }
    else { for(const [a,b,r,c] of [[-1.15,0.8,0.22,SKY],[1.15,1.5,0.2,ROSE],[-1.1,2.3,0.16,MINT],[1.05,0.5,0.14,GOLD]]) put(q,blob(0,0,r,r*0.85,40+r*100,18,0.14),c,0.28,b,a,0.03); for(let i=0;i<4;i++) put(q,[[0,0],[0.42,0],[0.36,-1.5+i*0.1],[0.06,-1.6]],[ROSE,GOLD,MINT,SKY][i],-0.1,2.05,-0.85+i*0.42,0.04); } }
  for(let i=-1;i<=1;i++){ put(q,box(-0.24,0,0.24,0.66),'#ffd98a',0.29,2.75,i*0.85,0.04,paper('#ffd98a',{extra:{emissive:'#ffb552',emissiveIntensity:0.6}})); }
  put(q,box(-1.65,0,1.65,0.16),CREAM,0.05,3.85,0,0.6); put(q,[[-1.8,0],[1.8,0],[0,2.0]],roof,0.1,3.98,0,0.5); put(q,circlePts(0.36,9,20),CREAM,0.4,4.6,0,0.05); put(q,box(-0.03,-0.02,0.03,0.24),PLUM,0.45,4.6,0,0.03); put(q,box(-0.02,-0.03,0.18,0.03),PLUM,0.45,4.6,0,0.03); }
export const guestsB=(g)=>{ // after the party, in small groups
  const UP=1.8; popcorn(g,-7.7,0.09,19.6,0.45); guest(g,'g02',1.5,-6.0,0.09,20.3,-1,0.1); guest(g,'g01',1.75,-8.9,0.09,21.2,1,0.3);
  guest(g,'g12',1.6,-0.6,0.1,18.6,1,0); guest(g,'g08',3.3,1.5,0.09,18.4,-1,-0.1);
  guest(g,'g04',1.35,-4.6,UP+0.75,9.3,1,0); guest(g,'g09',3.6,-0.4,UP,13.2-1.6,-1,-0.1);
};
export const party=(g)=>{ const cx=-3.0,z=19.6,S=1.8/5,R=5.6,D=0.78, on=(a,i)=>[cx+Math.cos(a)*(R+(i+0.45)*D),S*(i+1)+0.02,z+Math.sin(a)*(R+(i+0.45)*D)]; const put1=(n,h,a,i,f)=>{const [x,y,zz]=on(a,i); guest(g,n,h,x,y,zz,f,0);};
  put1('g06',1.6,Math.PI*1.17,0,1); put1('g01',1.9,Math.PI*1.30,1,1); put1('g09',3.7,Math.PI*1.40,3,1); put1('g08',3.4,Math.PI*1.60,3,1); put1('g12',1.8,Math.PI*1.71,1,-1); put1('g04',1.65,Math.PI*1.83,0,-1); };

export const confetti=(g,x0,x1,y0,y1,z0,z1,n=90,seed=5)=>{ const R=rng(seed),C=[ROSE,GOLD,MINT,SKY,LILAC,ORANGE]; for(let i=0;i<n;i++){ const s=0.07+R()*0.06,m=put(g,box(-s,-s*0.6,s,s*0.6),C[i%6],z0+R()*(z1-z0),y0+R()*(y1-y0),x0+R()*(x1-x0),0.015,paper(C[i%6],{extra:{emissive:C[i%6],emissiveIntensity:0.25}})); m.rotation.set(R()*3,R()*3,R()*3); m.castShadow=false; } };
export const streamer=(g,x,y,z,c,h=1.6,dir=1)=>{ const pts=[]; for(let i=0;i<=40;i++){const u=i/40; pts.push(new THREE.Vector3(x+dir*u*0.7+Math.sin(u*16)*0.13,y-u*h,z+Math.cos(u*16)*0.13));} const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),80,0.035,4),paper(c)); m.scale.z=1; g.add(m); };
export const parcelsOpen=(g,x,z)=>{ const R=rng(9); for(const [dx,s] of [[-0.75,1],[1.15,-1]]){ const pts=[]; for(let i=0;i<22;i++){const a=i/22*TAU,r=(i%2?0.95:0.7)+R()*0.12; pts.push([x+dx+Math.cos(a)*r,z+0.15+Math.sin(a)*r*0.8]);} flat(g,pts,0.115,'#fbf8f0',0.02); for(let i=0;i<9;i++){const a=R()*TAU,r=R()*0.62; flat(g,blob(x+dx+Math.cos(a)*r,z+0.15+Math.sin(a)*r*0.75,0.1,0.06,i+2,9,0.08),0.13,[ROSE,GOLD,MINT,SKY,LILAC][i%5],0.01);} } };
/* closer round, for the party */
export const party2=(g)=>{ const S=1.8/5; const q=(n,h,x,i,z,f,r=0)=>guest(g,n,h,x,i<0?0.1:S*(i+1)+0.02,z,f,r);
  q('g06',1.65,-5.9,-1,18.4,1); q('g01',1.95,-5.35,0,14.15,1); q('g01',1.95,-90,0,14.2,1); q('g09',3.9,-4.5,1,13.1,1); q('g08',3.5,-1.75,1,13.0,-1); q('g12',1.9,-0.55,0,14.1,-1); q('g04',1.7,0.1,-1,18.2,-1);
  parcelsOpen(g,-3.2,19.2); confetti(g,-8,2,1.2,5.6,15,20.5,130); streamer(g,-6.2,4.7,17,ROSE,1.7,1); streamer(g,-0.4,4.8,17,GOLD,1.6,-1); streamer(g,-4.9,5.0,16,SKY,1.3,-1); streamer(g,0.9,4.6,18,LILAC,1.6,1); };

/* ---------- A: the street ---------- */
export function A(g){
  flat(g,box(-13.6,4.6,8,26.5),0.05,'#8c5f72',0.03);
  flat(g,[[-6.6,26.5],[0.8,26.5],[-0.2,17],[1.9,13.2],[1.9,9],[-1,6],[-5,6],[-7.9,9],[-7.9,13.2],[-5.6,17]],0.07,'#f0c0ac'); 
  const R=rng(3); for(let r=0;r<17;r++){ const z=25.9-r*0.62; const n=9; for(let i=0;i<n;i++) flat(g,blob(-5.7+i*0.68+(r%2)*0.34,z,0.29,0.24,r*9+i,9,0.05),0.085,['#f7d3bf','#e9ab9b','#f3c4ae'][Math.floor(R()*3)],0.02); }
  flat(g,blob(-3,10.6,4.4,3.7,33,48,0.01),0.1,'#fbe3c8'); flat(g,blob(-3,10.6,4.1,3.4,34,48,0.01),0.11,'#f4b8a6');
  tower(g,-3,0,5.4,1.12); teacups(g,-3,0.1,10.6,0.8);
  const L=[[-8.4,24.0,1.15,2.6,2,'#b5d2ee','#4a7cb8',GOLD,'gable','cat'],[-7.75,21.1,1.0,2.6,3,'#f7b99a','#cc4f55',SKY,'mans'],[-7.55,14.9,1.0,2.6,3,'#cdb7ee','#7b62c4',ROSE,'step','mouse'],[-8.3,12.2,0.95,2.6,2,'#f8d68a','#dd7d3e',MINT,'gable'],[-7.4,8.6,0.55,2.7,3,'#a9dccb','#3f9c8b',ORANGE,'mans']];
  for(const [x,z,r,w,f,a,b,c,s,k] of L) H(g,x,0,z,r,w,f,a,b,c,s,k?{keeper:keeper(k)}:{});
  const M=[[2.4,24.0,-1.15,2.6,3,'#a9dccb','#3f9c8b',ORANGE,'step','pig'],[1.75,21.1,-1.0,2.6,2,'#cdb7ee','#7b62c4',ROSE,'gable'],[1.55,14.9,-1.0,2.6,3,'#f8d68a','#dd7d3e',MINT,'mans','mole'],[2.3,12.2,-0.95,2.6,2,'#b5d2ee','#4a7cb8',GOLD,'step'],[1.4,8.6,-0.55,2.7,3,'#f7b99a','#cc4f55',SKY,'gable']];
  for(const [x,z,r,w,f,a,b,c,s,k] of M) H(g,x,0,z,r,w,f,a,b,c,s,k?{keeper:keeper(k)}:{});
  gate(g,-7.6,0,18.0,1.05,'#f3b9c6','#b84d7c','garden'); gate(g,1.6,0,18.0,-1.05,'#f8d68a','#dd7d3e','work');
  for(const [z,y,s] of [[22.6,4.6,0],[19.2,5.0,1],[15.9,4.9,0],[12.8,5.2,1]]) lamps(g,[-7.0,y,z],[1.0,y+(s?0.3:-0.2),z-0.6],10,0.75,s===1);
  // a basket of popcorn that travels over the street on a line
  { const q=new THREE.Group(); g.add(q); const a=[-6.6,4.4,20.6],b=[0.8,3.7,20.2]; put(q,box(0,-0.015,Math.hypot(b[0]-a[0],b[1]-a[1]),0.015),PLUM,a[2],a[1],a[0],0.03).rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0]); put(q,box(-0.02,-0.55,0.02,0),PLUM,20.45,4.22,-4.9,0.03); put(q,[[-0.32,-0.95],[0.32,-0.95],[0.42,-0.5],[-0.42,-0.5]],'#c98a5a',20.45,4.22,-4.9,0.3); for(let i=0;i<9;i++) put(q,circlePts(0.12,i+2,9),i%3?'#fffaf0':'#ffe9a8',20.6,3.76+(i%3)*0.09,-5.22+i*0.08,0.05); }
  for(const [x,z] of [[-5.9,23],[-0.1,23],[-5.9,14.6],[-0.1,14.6]]) pool(g,x,0.1,z,2.1,'#ffb040',0.55); pool(g,-3,0.12,10.6,4,'#ffbf62',0.45);
}
export const guestsA=(g)=>{ popcorn(g,-5.6,0.08,20.2,0.6); guest(g,'g02',1.5,-4.3,0.08,20.9,-1,0.1); guest(g,'g01',1.75,-6.0,0.08,22.6,1,0.4); guest(g,'g08',3.3,-0.5,0.08,18.4,-1,-0.1); guest(g,'g12',1.55,-1.5,0.08,16.0,1,0); guest(g,'g04',1.3,-4.3,0.85,9.8,1,0); guest(g,'g09',3.6,-5.9,0.08,15.4,1,0.2); };

/* ---------- C: the pop-up book ---------- */
export function C(g){ const cx=-3;
  for(let i=0;i<5;i++) flat(g,box(-13.2+i*0.05,5.0+i*0.04,7.2-i*0.05,26.1-i*0.04),0.05+i*0.05,i%2?'#e9ddc6':'#fffaf0',0.045);
  const Y=0.27; flat(g,box(-13.6,4.7,7.6,26.4),0.045,'#8a3f63',0.04);
  // the fold down the middle, and what is printed on the pages
  flat(g,box(cx-0.05,5.1,cx+0.05,26.0),Y,'#d8c7ab',0.01); flat(g,blob(cx,18.4,6.4,5.6,61,60,0.005),Y,'#f6b9a6',0.012); flat(g,blob(cx,18.4,6.0,5.25,62,60,0.005),Y+0.006,'#fbdcc4',0.012);
  for(let i=0;i<14;i++){const a=i/14*TAU; flat(g,[[cx+Math.cos(a-0.09)*2.2,18.4+Math.sin(a-0.09)*1.9],[cx+Math.cos(a+0.09)*2.2,18.4+Math.sin(a+0.09)*1.9],[cx+Math.cos(a)*5.3,18.4+Math.sin(a)*4.6]],Y+0.012,[ROSE,GOLD,MINT,SKY,LILAC,ORANGE][i%6],0.012);}
  // rows of town, each cut out of one sheet, one behind the other, standing up out of the page in a V
  const row=(z,y0,hs,wall,roofC,bend,seed,span)=>{ const R=rng(seed); for(const s of [-1,1]){ const q=new THREE.Group(); q.position.set(cx,Y,z); q.rotation.y=-s*bend; g.add(q); let x=0.75; const n=hs.length; const w=span/n; for(let i=0;i<n;i++){ const h=hs[i],a=x,b=x+w; x=b; const pk=i%3; const top=pk===0?[[b,h],[(a+b)/2,h+w*0.6],[a,h]]:pk===1?[[b,h],[b,h+0.35],[b-w*0.25,h+0.35],[b-w*0.25,h+0.8],[a+w*0.25,h+0.8],[a+w*0.25,h+0.35],[a,h+0.35],[a,h]]:[[b,h],[b-w*0.2,h+0.9],[a+w*0.2,h+0.9],[a,h]]; const f=p=>p.map(([X,yy])=>[s*X,yy]); const fix=p=>s>0?p:p.slice().reverse(); put(q,fix(f([[a,0],[b,0],[b,h],[a,h]])),wall[i%wall.length],0,0,0,0.05); put(q,fix(f(top)),roofC[i%roofC.length],0.03,0,0,0.05); const fl=Math.floor((h-0.4)/0.95); for(let r=0;r<fl;r++) for(let k=0;k<2;k++){ const X=s*(a+w*(0.3+k*0.4)); put(q,box(X-0.17,0.55+r*0.95,X+0.17,1.05+r*0.95),'#ffe3a6',0.05,0,0,0.03,K.W?null:paper('#ffe3a6',{extra:{emissive:'#ffb552',emissiveIntensity:0.6}})); } 
      // the fold that holds it to the page
      flat(q,(s>0?[[a+0.1,0],[b-0.1,0],[b-0.2,0.55],[a+0.2,0.55]]:[[-b+0.1,0],[-a-0.1,0],[-a-0.2,0.55],[-b+0.2,0.55]]),0.03,'#fffaf0',0.02); } } };
  row(6.2,0,[4.7,5.4,4.4,5.0,3.9],['#7f6fbf','#6f86c9','#8d77c9'],['#5a4a9c','#4a62a8'],0.28,3,9.6);
  row(8.8,0,[3.3,2.8,3.6,2.9],['#e98aa0','#f0a08a','#d97fae'],['#b84d7c','#cc4f55'],0.42,4,8.6);
  row(11.6,0,[0,1.9,2.3,1.7],['#f8d68a','#a9dccb','#f7c39a'],['#dd7d3e','#3f9c8b'],0.62,5,8.4);
  tower(g,cx,Y,5.6,1.08);
  // the teacups on crossed strips that push them up
  for(const s of [-1,1]) for(const dz of [-0.9,0.9]) put(g,[[-2.2,0],[-1.8,0],[2.2,1.1],[1.8,1.1]].map(([a,b])=>[a*s,b]).sort?(s>0?[[-2.2,0],[-1.8,0],[2.2,1.1],[1.8,1.1]]:[[1.8,0],[2.2,0],[-1.8,1.1],[-2.2,1.1]]):[],[ROSE,MINT][s>0?0:1],12.1+dz,Y,cx,0.08);
  teacups(g,cx,Y+1.1,12.1,0.8);
  // trees of lamps that fold up too
  for(const [x,z,c] of [[-8.6,16.0,MINT],[2.6,16.0,SKY]]){ put(g,box(-0.07,0,0.07,2.6),WOOD,z,Y,x); for(let i=0;i<3;i++) put(g,[[-0.95+i*0.22,0],[0.95-i*0.22,0],[0,1.0]],c,z+0.05+i*0.03,Y+1.0+i*0.6,x,0.05); for(let i=0;i<7;i++) put(g,circlePts(0.12,i+3,12),'#ffe49a',z+0.18,Y+1.05+(i%3)*0.6,x-0.7+i*0.23,0.05,K.W?null:paper('#ffe49a',{extra:{emissive:'#ffc040',emissiveIntensity:0.9}})); }
  // a corner of the page curls up: the way to the workshop. Her ribbon is the book's bookmark: the way to the garden
  { const m=new THREE.Mesh(new THREE.CylinderGeometry(0.95,0.95,5.2,28,1,true,0,Math.PI*1.25),paper('#fffaf0',{side:THREE.DoubleSide})); m.rotation.set(Math.PI/2,0,0,'YXZ'); m.rotation.y=-0.55; m.position.set(5.2,1.1,18.2); m.castShadow=true; g.add(m); for(const [x,z,r,c] of [[5.9,19.6,0.5,ROSE],[6.5,18.4,0.42,SKY],[6.0,17.2,0.36,GOLD]]) flat(g,blob(x,z,r,r*0.7,31+r*50,20,0.12),Y+0.03,c,0.02); pool(g,5.9,Y+0.05,18.6,1.9,'#ffc04a',0.8); }
  { const pts=[]; for(let i=0;i<=30;i++){const u=i/30; pts.push([-4.6-u*8.6,21.2-u*3.6+Math.sin(u*7)*0.7]);} const o=[...pts.map(([x,z])=>[x,z-0.24]),...pts.reverse().map(([x,z])=>[x,z+0.24])]; flat(g,o.reverse(),Y+0.04,'#8a4fc4',0.03); }
  pool(g,cx,Y+0.03,18.4,5,'#ffbf62',0.35); lamps(g,[-9.8,5.0,12],[cx,8.6,6.4],10,0.9); lamps(g,[3.8,5.0,12],[cx,8.6,6.4],10,0.9);
}
export const guestsC=(g)=>{ const Y=0.28; popcorn(g,-7.4,Y,18.6,0.45); guest(g,'g02',1.5,-5.8,Y,19.3,-1,0.1); guest(g,'g01',1.75,-8.7,Y,20.2,1,0.3); guest(g,'g12',1.6,-0.6,Y,17.8,1,0); guest(g,'g08',3.3,1.4,Y,17.7,-1,-0.1); guest(g,'g04',1.3,-4.2,Y+1.95,11.5,1,0); guest(g,'g09',3.7,1.0,Y,13.2,-1,-0.1); };
export const bath=(g)=>{ const x=1.5,z=22.0,C=[ROSE,GOLD,MINT,SKY,LILAC,ORANGE],R=rng(12); const q=(r,y,c,d)=>flat(g,blob(x,z,r,r*0.8,71,44,0.01),y,c,d); q(1.75,0.42,'#d9546a',0.36); q(1.55,0.44,'#fff4e2',0.03); const ball=(a,b,c,r,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),paper(K.W?'#f1f3f8':C[i%6])); m.position.set(a,b,c); m.castShadow=true; g.add(m);}; for(let i=0;i<46;i++){const a=R()*TAU,r=Math.sqrt(R())*1.3; ball(x+Math.cos(a)*r,0.52+R()*0.16,z+Math.sin(a)*r*0.78,0.19,i);} if(!K.W) for(const [a,b,c] of [[-1.7,2.0,12.9],[-1.4,1.62,13.6],[-1.55,1.75,14.0],[-1.0,0.95,14.6],[-0.9,0.9,15.1],[-0.3,0.28,16.4],[0.35,0.5,19.0]]) ball(a,b,c,0.19,Math.floor(R()*6)); };

/* ---------- the workshop: a paper barn ---------- */
export function Wk(g){ const R=rng(21), X0=7.6,X1=22.4,ZB=8.6, WALL=['#3f6f74','#457a7e'], BEAM='#8a5a3c';
  flat(g,box(X0-0.4,4,24.6,26.4),0.05,'#5b3f38',0.03); for(let i=0;i<17;i++){ const a=X0+i*0.88; flat(g,box(a,ZB,a+0.84,24.6),0.075,['#a9774c','#9c6b43','#b28153'][i%3],0.02); }
  // old paint, everywhere it was ever dropped
  for(let i=0;i<34;i++){ const x=X0+0.6+R()*13.6,z=ZB+0.7+R()*15; if(Math.abs(x-15)<3.3&&Math.abs(z-15.2)<2.4)continue; const r=0.1+R()*0.32; flat(g,blob(x,z,r,r*0.8,i+4,16,0.16),0.09+i*0.0004,[ROSE,SKY,GOLD,MINT,LILAC,ORANGE][i%6],0.01); }
  // back wall and the two sides
  const wall=(x0,x1,z,h,rot,px)=>{ const q=new THREE.Group(); q.position.set(px,0,z); q.rotation.y=rot; g.add(q); const n=Math.round((x1-x0)/0.75),s=(x1-x0)/n; for(let i=0;i<n;i++) put(q,box(x0+i*s,0,x0+(i+1)*s-0.03,h),WALL[i%2],0,0,0,0.1); return q; };
  const B=wall(0,X1-X0,ZB,5.6,0,X0); wall(0,9,ZB,5.6,-Math.PI/2+0.12,X1+0.1); wall(0,6.2,ZB,5.6,-Math.PI/2-0.1,X0-0.1);
  for(const x of [X0,12.4,17.6,X1]) put(g,box(-0.2,0,0.2,5.7),BEAM,ZB+0.2,0,x,0.3); put(g,box(X0-0.3,0,X1+0.3,0.36),BEAM,ZB+0.35,5.35,0,0.4);
  // left: pots of paint in the order of the rainbow, on shelves
  const RB=['#e0566b','#ee8a4e','#f0c04e','#8cc572','#5cb8ac','#6aa9dd','#8d78d0','#d983b8'];
  for(let k=0;k<3;k++){ put(g,box(8.0,0,12.0,0.12),BEAM,ZB+0.5,1.75+k*1.1,0,0.7); for(let i=0;i<7;i++){ const x=8.35+i*0.55,y=1.87+k*1.1; const c=RB[(i+k*3)%8]; const m=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.18,0.5,14),paper('#efe6d4')); m.position.set(x,y+0.25,ZB+0.55); m.castShadow=true; g.add(m); put(g,[[-0.2,0.18],[-0.1,0.06],[0,0.2],[0.1,0.02],[0.2,0.16],[0.21,0.5],[-0.21,0.5]],c,ZB+0.78,y,x,0.03); } }
  // the middle: the giant roll on the wall; the sheet runs off it, down and over the floor
  { const m=new THREE.Mesh(new THREE.CylinderGeometry(0.85,0.85,6,32),paper('#fbf8f0')); m.rotation.z=Math.PI/2; m.position.set(15,3.55,ZB+1.25); m.castShadow=m.receiveShadow=true; g.add(m); for(const x of [11.92,18.08]){ const d=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,0.16,28),paper(ROSE)); d.rotation.z=Math.PI/2; d.position.set(x,3.55,ZB+1.25); d.castShadow=true; g.add(d); put(g,box(-0.12,0,0.12,3.6),BEAM,ZB+1.25,0,x+(x<15?-0.2:0.2),0.3);} 
    const n=26, pts=[]; for(let i=0;i<=n;i++){const u=i/n; const z=ZB+2.1+Math.pow(u,1.9)*2.5, y=3.5*Math.pow(1-u,1.75)+0.11; pts.push([z,y]);} const geo=new THREE.BufferGeometry(),v=[],ix=[],uv=[]; pts.forEach(([z,y],i)=>{v.push(12,y,z,18,y,z);uv.push(0,i/n,1,i/n);}); for(let i=0;i<n;i++){const a=i*2; ix.push(a,a+2,a+1,a+1,a+2,a+3);} geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(ix); geo.computeVertexNormals(); const s=new THREE.Mesh(geo,paper('#fbf8f0',{side:THREE.DoubleSide})); s.castShadow=s.receiveShadow=true; g.add(s); flat(g,box(12,ZB+4.5,18,18.6),0.115,'#fbf8f0',0.02); }
  // what she has made on it so far
  { const C=[ROSE,SKY,GOLD]; for(let i=0;i<15;i++){const u=i/14, x=12.4+u*4.0, z=16.2+Math.sin(u*5)*1.1; flat(g,blob(x,z+(i%2?0.13:-0.13),0.16,0.09,i+3,10,0.06),0.13,C[i%2],0.01);} const star=(x,z,r,c,a)=>flat(g,Array.from({length:10},(_,i)=>[x+Math.sin(a+i/10*TAU)*(i%2?r*0.45:r),z+Math.cos(a+i/10*TAU)*(i%2?r*0.45:r)]).reverse(),0.135,c,0.01); [[13.1,14.4],[14.3,17.7],[15.4,14.2],[16.9,16.9],[17.2,14.6],[12.9,17.9]].forEach(([x,z],i)=>star(x,z,0.4,[GOLD,LILAC,LEAF,ORANGE,SKY,ROSE][i],i)); }
  // paint runs out of three tipped tubs that stand up on a plank
  put(g,box(8.0,0,11.9,0.9),BEAM,12.0,0,0,0.9); for(const [i,c] of [ROSE,GOLD,SKY].entries()){ const x=8.65+i*1.25; const m=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.36,0.8,18,1,false),paper('#efe6d4')); m.position.set(x,1.32,12.1); m.rotation.x=1.15; m.castShadow=true; g.add(m); put(g,circlePts(0.36,i+3,18),c,12.5,1.47,x,0.03).rotation.x=-0.42; put(g,[[-0.24,0],[0.24,0],[0.2,1.35],[-0.2,1.35]],c,12.56,0.06,x,0.06); const o=[],o2=[]; for(let k=0;k<=18;k++){const u=k/18,z=12.4+u*8.6,q=x+Math.sin(u*4+i)*0.32,w=0.3+u*0.1; o.push([q-w,z]); o2.unshift([q+w,z]);} flat(g,[...o,[x+Math.sin(4+i)*0.32,21.5],...o2],0.1+i*0.002,c,0.02); }
  // right: rolls in pigeon holes, a ladder, big scissors on the wall
  for(let k=0;k<3;k++) for(let i=0;i<4;i++){ const x=18.75+i*0.86,y=0.65+k*0.92; put(g,circlePts(0.38,i+k*4+3,22),['#fbf3e2',ROSE,SKY,GOLD,MINT,LILAC][(i*2+k)%6],ZB+0.75+((i+k)%3)*0.12,y,x,0.3); put(g,circlePts(0.13,5,14),'#5b3f38',ZB+0.93+((i+k)%3)*0.12,y,x,0.04); } put(g,box(18.2,0,22.0,0.14),BEAM,ZB+0.6,3.1,0,0.8);
  { const q=new THREE.Group(); q.position.set(20.1,3.95,ZB+0.4); q.rotation.z=0.5; q.scale.setScalar(1.15); g.add(q); put(q,[[-0.1,0],[0.12,0],[0.36,1.0]].map(([a,b])=>[a,b]),'#dfe6ea',0); put(q,[[-0.12,0],[0.1,0],[-0.34,1.0]],'#c9d3d9',0.05); put(q,circlePts(0.26,3,18),ROSE,0.06,-0.2,-0.24); put(q,circlePts(0.26,4,18),ROSE,0.08,-0.2,0.24); put(q,circlePts(0.13,4,14),'#457a7e',0.1,-0.2,-0.24); put(q,circlePts(0.13,4,14),'#457a7e',0.12,-0.2,0.24); }
  { const q=new THREE.Group(); q.position.set(21.4,0,11.2); q.rotation.set(-0.22,-0.7,0,'YXZ'); g.add(q); for(const x of [-0.35,0.35]) put(q,box(x-0.06,0,x+0.06,4.3),'#d9a86c',0); for(let i=0;i<8;i++) put(q,box(-0.35,0.35+i*0.5,0.35,0.44+i*0.5),'#e4b87e',0.05); }
  // washing line with paper that dries
  { const a=[X0+0.2,5.0,13.4],b=[X1-0.4,5.0,13.4]; const at=u=>[a[0]+(b[0]-a[0])*u,5.0-Math.sin(u*Math.PI)*0.45]; for(let i=0;i<20;i++){const [x,y]=at(i/20),[x1,y1]=at((i+1)/20); const m=put(g,box(0,-0.02,Math.hypot(x1-x,y1-y),0.02),PLUM,13.4,y,x,0.03); m.rotation.z=Math.atan2(y1-y,x1-x);} for(const [i,u] of [0.07,0.18,0.7,0.8].entries()){ const [x,y]=at(u); const q=new THREE.Group(); q.position.set(x,y,13.42); q.rotation.set(0,(i-2)*0.06,(i%2?-1:1)*0.05); g.add(q); put(q,box(-0.62,-1.25,0.62,0),'#fbf8f0',0,0,0,0.03); for(let k=0;k<7;k++){ const c=[ROSE,SKY,GOLD,MINT,LILAC,ORANGE][(k+i)%6]; put(q,i%2?blob(0,0,0.13,0.1,k+3,12,0.1):Array.from({length:10},(_,j)=>[Math.sin(j/10*TAU)*(j%2?0.08:0.18),Math.cos(j/10*TAU)*(j%2?0.08:0.18)]).reverse(),c,0.03,-0.25-Math.floor(k/3)*0.38,-0.38+(k%3)*0.38,0.02);} for(const e of [-0.45,0.45]) put(q,box(e-0.05,-0.12,e+0.05,0.12),GOLD,0.04,0,0,0.05);} }
  // the one big lamp over the sheet
  { const x=15,y=5.05,z=14.4; put(g,box(-0.03,0,0.03,2),PLUM,z,y+0.5,x); const m=new THREE.Mesh(new THREE.ConeGeometry(1.05,0.75,28,1,true),paper(GOLD,{side:THREE.DoubleSide})); m.position.set(x,y+0.3,z); m.castShadow=false; g.add(m); const b=new THREE.Mesh(new THREE.SphereGeometry(0.3,18,12),new THREE.MeshBasicMaterial({color:'#fff3c8'})); b.position.set(x,y-0.02,z); g.add(b); pool(g,x,0.14,16,4.6,'#ffb74a',0.16); }
}

export function Wb(g){ const R=rng(21), X0=7.6,X1=22.4,ZB=8.6, WALL=['#3f6f74','#457a7e'], BEAM='#8a5a3c';
  flat(g,box(X0-0.9,4,25.6,26.4),0.014,'#5b3f38',0.008); for(let i=0;i<17;i++){ const a=X0+i*0.88; flat(g,box(a,ZB,a+0.84,26.3),0.0165,['#a9774c','#9c6b43','#b28153'][i%3],0.01); }
  // old paint, everywhere it was ever dropped
  for(let i=0;i<34;i++){ const x=X0+0.6+R()*13.6,z=ZB+0.7+R()*15; if(Math.abs(x-15)<3.3&&Math.abs(z-15.2)<2.4)continue; const r=0.1+R()*0.32; flat(g,blob(x,z,r,r*0.8,i+4,16,0.16),0.0175+i*0.0001,[ROSE,SKY,GOLD,MINT,LILAC,ORANGE][i%6],0.01); }
  // back wall and the two sides
  const wall=(x0,x1,z,h,rot,px)=>{ const q=new THREE.Group(); q.position.set(px,0,z); q.rotation.y=rot; g.add(q); const n=Math.round((x1-x0)/0.75),s=(x1-x0)/n; for(let i=0;i<n;i++) put(q,box(x0+i*s,0,x0+(i+1)*s-0.03,h),WALL[i%2],0,0,0,0.1); return q; };
  const B=wall(0,X1-X0,ZB,5.6,0,X0); wall(0,9,ZB,5.6,-Math.PI/2+0.12,X1+0.1); wall(0,6.2,ZB,5.6,-Math.PI/2-0.1,X0-0.1);
  for(const x of [X0,12.4,17.6,X1]) put(g,box(-0.2,0,0.2,5.7),BEAM,ZB+0.2,0,x,0.3); put(g,box(X0-0.3,0,X1+0.3,0.36),BEAM,ZB+0.35,5.35,0,0.4);
  // left: pots of paint in the order of the rainbow, on shelves
  const RB=['#e0566b','#ee8a4e','#f0c04e','#8cc572','#5cb8ac','#6aa9dd','#8d78d0','#d983b8'];
  for(let k=0;k<3;k++){ put(g,box(8.0,0,12.0,0.12),BEAM,ZB+0.5,1.75+k*1.1,0,0.7); for(let i=0;i<7;i++){ const x=8.35+i*0.55,y=1.87+k*1.1; const c=RB[(i+k*3)%8]; const m=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.18,0.5,14),paper('#efe6d4')); m.position.set(x,y+0.25,ZB+0.55); m.castShadow=true; g.add(m); put(g,[[-0.2,0.18],[-0.1,0.06],[0,0.2],[0.1,0.02],[0.2,0.16],[0.21,0.5],[-0.21,0.5]],c,ZB+0.78,y,x,0.03); } }
  // the middle: the giant roll on the wall; the sheet runs off it, down and over the floor
  { const m=new THREE.Mesh(new THREE.CylinderGeometry(0.85,0.85,6,32),paper('#fbf8f0')); m.rotation.z=Math.PI/2; m.position.set(15,3.55,ZB+1.25); m.castShadow=m.receiveShadow=true; g.add(m); for(const x of [11.92,18.08]){ const d=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,0.16,28),paper(ROSE)); d.rotation.z=Math.PI/2; d.position.set(x,3.55,ZB+1.25); d.castShadow=true; g.add(d); put(g,box(-0.12,0,0.12,3.6),BEAM,ZB+1.25,0,x+(x<15?-0.2:0.2),0.3);} 
    const n=18, pts=[]; for(let i=0;i<=n;i++){const u=i/n; pts.push([ZB+2.1+u*1.9+Math.sin(u*Math.PI)*-0.25,3.5*(1-u)+0.42*u+0.0]);} const geo=new THREE.BufferGeometry(),v=[],ix=[],uv=[]; pts.forEach(([z,y],i)=>{v.push(12,y,z,18,y,z);uv.push(0,i/n,1,i/n);}); for(let i=0;i<n;i++){const a=i*2; ix.push(a,a+2,a+1,a+1,a+2,a+3);} geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(ix); geo.computeVertexNormals(); const s=new THREE.Mesh(geo,paper('#fbf8f0',{side:THREE.DoubleSide})); s.castShadow=s.receiveShadow=true; g.add(s);  }
  // right: rolls in pigeon holes, a ladder, big scissors on the wall
  for(let k=0;k<3;k++) for(let i=0;i<4;i++){ const x=18.75+i*0.86,y=0.65+k*0.92; put(g,circlePts(0.38,i+k*4+3,22),['#fbf3e2',ROSE,SKY,GOLD,MINT,LILAC][(i*2+k)%6],ZB+0.75+((i+k)%3)*0.12,y,x,0.3); put(g,circlePts(0.13,5,14),'#5b3f38',ZB+0.93+((i+k)%3)*0.12,y,x,0.04); } put(g,box(18.2,0,22.0,0.14),BEAM,ZB+0.6,3.1,0,0.8);
  { const q=new THREE.Group(); q.position.set(20.1,3.95,ZB+0.4); q.rotation.z=0.5; q.scale.setScalar(1.15); g.add(q); put(q,[[-0.1,0],[0.12,0],[0.36,1.0]].map(([a,b])=>[a,b]),'#dfe6ea',0); put(q,[[-0.12,0],[0.1,0],[-0.34,1.0]],'#c9d3d9',0.05); put(q,circlePts(0.26,3,18),ROSE,0.06,-0.2,-0.24); put(q,circlePts(0.26,4,18),ROSE,0.08,-0.2,0.24); put(q,circlePts(0.13,4,14),'#457a7e',0.1,-0.2,-0.24); put(q,circlePts(0.13,4,14),'#457a7e',0.12,-0.2,0.24); }
  { const q=new THREE.Group(); q.position.set(21.4,0,11.2); q.rotation.set(-0.22,-0.7,0,'YXZ'); g.add(q); for(const x of [-0.35,0.35]) put(q,box(x-0.06,0,x+0.06,4.3),'#d9a86c',0); for(let i=0;i<8;i++) put(q,box(-0.35,0.35+i*0.5,0.35,0.44+i*0.5),'#e4b87e',0.05); }
  // washing line with paper that dries
  { const a=[X0+0.2,5.6,11.4],b=[X1-0.4,5.6,11.4]; const at=u=>[a[0]+(b[0]-a[0])*u,5.6-Math.sin(u*Math.PI)*0.45]; for(let i=0;i<20;i++){const [x,y]=at(i/20),[x1,y1]=at((i+1)/20); const m=put(g,box(0,-0.02,Math.hypot(x1-x,y1-y),0.02),PLUM,11.4,y,x,0.03); m.rotation.z=Math.atan2(y1-y,x1-x);} for(const [i,u] of [0.05,0.88].entries()){ const [x,y]=at(u); const q=new THREE.Group(); q.position.set(x,y,11.42); q.rotation.set(0,(i-2)*0.06,(i%2?-1:1)*0.05); g.add(q); put(q,box(-0.62,-1.25,0.62,0),'#fbf8f0',0,0,0,0.03); for(let k=0;k<7;k++){ const c=[ROSE,SKY,GOLD,MINT,LILAC,ORANGE][(k+i)%6]; put(q,i%2?blob(0,0,0.13,0.1,k+3,12,0.1):Array.from({length:10},(_,j)=>[Math.sin(j/10*TAU)*(j%2?0.08:0.18),Math.cos(j/10*TAU)*(j%2?0.08:0.18)]).reverse(),c,0.03,-0.25-Math.floor(k/3)*0.38,-0.38+(k%3)*0.38,0.02);} for(const e of [-0.45,0.45]) put(q,box(e-0.05,-0.12,e+0.05,0.12),GOLD,0.04,0,0,0.05);} }
  // the one big lamp over the sheet
  { const x=15,y=5.05,z=14.4; put(g,box(-0.03,0,0.03,2),PLUM,z,y+0.5,x); const m=new THREE.Mesh(new THREE.ConeGeometry(1.05,0.75,28,1,true),paper(GOLD,{side:THREE.DoubleSide})); m.position.set(x,y+0.3,z); m.castShadow=false; g.add(m); const b=new THREE.Mesh(new THREE.SphereGeometry(0.3,18,12),new THREE.MeshBasicMaterial({color:'#fff3c8'})); b.position.set(x,y-0.02,z); g.add(b); pool(g,x,0.036,16,4.2,'#ffb74a',0.10); }
}


/* the garden, a light touch: only paper lanterns on the water, reeds, and fireflies */
export function Gd(g){ const R=rng(31); const on=[[-24.5,9.5],[-20.8,8.2],[-18.2,9.8],[-26.0,7.2],[-13.5,13.2],[-13.5,20.4],[-16.4,8.6],[-22.6,10.6]]; for(const [i,[x,z]] of on.entries()){ const c=['#ffd98a','#ffb9c8','#bfe8ff'][i%3]; put(g,[[-0.2,0],[0.2,0],[0.26,0.42],[-0.26,0.42]],c,z,0.08,x,0.3,paper(c,{extra:{emissive:c,emissiveIntensity:0.7}})); flat(g,blob(x,z,0.42,0.3,i+3,12,0.06),0.075,'#fff4e2',0.02); pool(g,x,0.06,z+0.15,1.25,c,0.45); }
 for(let i=0;i<16;i++){ const m=new THREE.Mesh(new THREE.CircleGeometry(0.045,10),new THREE.MeshBasicMaterial({color:'#fff2a8'})); m.position.set(-27+R()*12,0.6+R()*2.2,10+R()*11); g.add(m);} 
 for(const [x,z] of [[-15.1,9.4],[-15.0,11.2],[-14.9,14.4],[-15.0,20.6],[-15.2,22.4]]) for(let k=0;k<6;k++){ const h=0.7+R()*0.7; const m=put(g,[[-0.05,0],[0.05,0],[0.01,h]],['#5c9a63','#79b56f'][k%2],z+R()*0.3,0.04,x+(R()-0.5)*0.7,0.03); m.rotation.z=(R()-0.5)*0.3; if(k%3===0) put(g,box(-0.05,0,0.05,0.28),'#8a5a3c',z+0.1,h*0.8,x+(k-2)*0.09,0.05);} }

/* ---------- the street, wider, with flat paper cups ---------- */
import { E, C as LIMB, P as PO, U, piece, ink } from './cut.js';
import { standCard } from './cardfield.js';
const WH='#eef0f6', dots=(g,list,c)=>{ for(const [x,y,r] of list) piece(g,c,E(x,y,r,r*0.95),0.2); };
const cupF=(c,d)=>({w:150,h:108,draw(g){ const k=K.W?'#e9ecf3':c; piece(g,k,U(LIMB(118,34,139,46,9),LIMB(139,46,136,66,9),LIMB(136,66,108,74,9))); piece(g,K.W?WH:CREAM,E(62,100,30,6)); piece(g,k,PO([[10,18],[114,18],[110,46],[98,74],[84,96],[40,96],[26,74],[14,46]])); dots(g,[[34,42,7.5],[62,46,7.5],[90,42,7.5],[46,68,7],[77,69,7]],K.W?'#dfe3ec':d); piece(g,K.W?WH:CREAM,PO([[5,12],[119,12],[118,26],[6,26]])); }});
const cupB=(c)=>({w:150,h:108,draw(g){ piece(g,K.W?'#d5dae5':CREAM,E(62,17,57,13)); piece(g,K.W?'#c3cad8':'#b9795f',E(62,18,50,9),0.3); }});
const potD=()=>({w:230,h:190,draw(g){ const c=K.W?'#e9ecf3':'#a98be0'; piece(g,c,U(LIMB(52,72,22,78,11),LIMB(22,78,24,122,11),LIMB(24,122,58,136,11))); piece(g,c,PO([[160,92],[196,48],[214,42],[220,54],[206,64],[172,130]])); piece(g,c,E(112,110,70,62)); dots(g,[[78,96,9],[112,86,9],[146,96,9],[92,126,9],[130,128,9]],K.W?'#dfe3ec':'#f7d98a'); piece(g,K.W?WH:GOLD,E(112,52,36,14)); piece(g,K.W?WH:ROSE,E(112,33,11,11)); piece(g,K.W?WH:CREAM,E(112,172,40,8)); }});
export function flatCup(g,x,y,z,c,s=1.15,who=null){ const b=standCard(cupB(c),s),f=standCard(cupF(c,CREAM),s); b.position.set(x,y,z-0.1); f.position.set(x,y,z+0.16); g.add(b,f); if(who) guest(g,who[0],who[1],x-0.12*s,y+who[2],z,who[3]); }
export const CUPS={x:-3,z:10.6,r:3.3,seats:[[-2.05,1.45,ROSE],[1.3,1.75,MINT],[-2.0,-0.75,SKY],[2.15,-0.45,GOLD]]};
export function flatTeacups(g,ride=true){ const {x,z,r,seats}=CUPS; flat(g,blob(x,z,r+0.35,(r+0.35)*0.92,91,52,0.006),0.16,ROSE,0.1); flat(g,blob(x,z,r+0.1,(r+0.1)*0.92,92,52,0.006),0.2,CREAM,0.05); flat(g,blob(x,z,r-0.45,(r-0.45)*0.92,93,52,0.006),0.215,MINT,0.02); flat(g,blob(x,z,r-0.8,(r-0.8)*0.92,94,52,0.006),0.23,CREAM,0.02);
  const p=standCard(potD(),2.5); p.position.set(x,0.22,z-0.2); g.add(p); const who={2:['g04',1.35,0.42,1],0:null}; seats.forEach(([a,b,c],i)=>flatCup(g,x+a,0.22,z+b,c,1.2,ride&&!g.userData.party?who[i]:null)); bubbles(g,x+1.6,2.5,z,7); }
// every house: [x, z of the middle of its front, turn, width, floors, wall, roof, trim, roof's shape, who keeps shop]
export const LEFT=[[-10.0,24.1,1.05,2.7,2,'#b5d2ee','#4a7cb8',GOLD,'gable','cat'],[-9.75,21.2,1.05,2.7,3,'#f7b99a','#cc4f55',SKY,'mans'],[-9.0,13.6,0.98,2.7,3,'#cdb7ee','#7b62c4',ROSE,'step','mouse'],[-8.75,10.7,0.9,2.7,2,'#f8d68a','#dd7d3e',MINT,'gable'],[-7.5,7.9,0.55,2.7,3,'#a9dccb','#3f9c8b',ORANGE,'mans']];
export const RIGHT=[[4.0,24.1,-1.05,2.7,3,'#a9dccb','#3f9c8b',ORANGE,'step','pig'],[3.75,21.2,-1.05,2.7,2,'#cdb7ee','#7b62c4',ROSE,'gable'],[3.0,13.6,-0.98,2.7,3,'#f8d68a','#dd7d3e',MINT,'mans','mole'],[2.75,10.7,-0.9,2.7,2,'#b5d2ee','#4a7cb8',GOLD,'step'],[1.5,7.9,-0.55,2.7,3,'#f7b99a','#cc4f55',SKY,'gable']];
export function S2(g){
  // one paving, from wall to wall and under the houses: no edge anywhere between the street and the shops
  flat(g,box(-12.7,4.8,6.9,26.45),0.07,'#efb9a4',0.03);
  const R=rng(3); for(let r=0;r<33;r++){ const z=26.15-r*0.64; for(let i=0;i<27;i++){ const x=-12.1+i*0.71+(r%2)*0.35; if(x>6.6||Math.hypot(x+3,(z-10.6)*1.05)<4.4)continue; flat(g,blob(x,z,0.31,0.26,r*9+i,9,0.05),0.085,['#f7d3bf','#e9ab9b','#f3c4ae','#f0bda6'][Math.floor(R()*4)],0.02);} }
  flat(g,blob(-3,10.6,4.7,4.3,33,48,0.01),0.1,'#fbe3c8'); tower(g,-3,0,5.6,0.8); flatTeacups(g);
  for(const [x,z,r,w,f,a,b,c,s,k] of [...LEFT,...RIGHT]) H(g,x,0,z,r,w,f,a,b,c,s,k?{keeper:keeper(k)}:{});
  [...LEFT,...RIGHT].forEach((h,i)=>front(g,h,i));
  gate(g,-9.4,0,17.2,0.62,'#f3b9c6','#b84d7c','garden'); gate(g,3.4,0,17.2,-0.62,'#f8d68a','#dd7d3e','work');
  // from gate to garden bridge, and from gate to stage door: a short alley
  for(const [x0,x1] of [[-12.6,-9.8],[3.8,6.8]]) for(const z of [15.7,18.5]) put(g,box(x0,0,x1,z<17?2.6:0.55),z<17?'#c99ab0':'#b98aa2',z,0,0,0.12);
  for(const [z,y,s] of [[23.4,5.6,0],[19.4,5.9,1],[15.4,5.7,0],[12.6,6.0,1]]) lamps(g,[-8.4,y,z],[2.4,y+(s?0.3:-0.2),z-0.6],13,0.95,s===1);
  { const a=[-8.3,5.0,15.6],b=[2.4,4.3,15.4],q=(u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]; const [bx,by]=q(0.8); put(g,box(0,-0.015,Math.hypot(b[0]-a[0],b[1]-a[1]),0.015),PLUM,a[2],a[1],a[0],0.03).rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0]); put(g,box(-0.02,-0.55,0.02,0),PLUM,15.5,by,bx,0.03); put(g,[[-0.32,-0.95],[0.32,-0.95],[0.42,-0.5],[-0.42,-0.5]],'#c98a5a',15.5,by,bx,0.3); if(!K.W) for(let i=0;i<9;i++) put(g,circlePts(0.12,i+2,9),i%3?'#fffaf0':'#ffe9a8',18.86,by-0.46+(i%3)*0.09,bx-0.32+i*0.08,0.05); }
  for(const [x,z] of [[-7.6,23.2],[1.6,23.2],[-7.2,13.8],[1.2,13.8]]) pool(g,x,0.1,z,2.1,'#ffb040',0.5); pool(g,-3,0.24,10.6,4,'#ffbf62',0.3);
}
export const S2guests=(g)=>{ popcorn(g,-7.75,0.08,13.9,0.55); guest(g,'g02',1.5,-5.5,0.08,15.2,-1,0.1); guest(g,'g01',1.75,-5.9,0.08,21.9,1,0.3); guest(g,"g08",3.3,0.9,0.08,17.9,-1,0.1); guest(g,'g12',1.6,-2.6,0.08,16.3,-1,0); guest(g,'g09',3.75,1.9,0.08,13.9,1,0); };
export const S2bath=(g,x=1.55,z=22.3)=>{ const C=[ROSE,GOLD,MINT,SKY,LILAC,ORANGE],R=rng(12); const q=(r,y,c,d)=>flat(g,blob(x,z,r,r*0.8,71,44,0.01),y,c,d); q(1.7,0.42,'#d9546a',0.36); q(1.5,0.44,CREAM,0.03); for(let i=0;i<46;i++){const a=R()*TAU,r=Math.sqrt(R())*1.25; const m=new THREE.Mesh(new THREE.SphereGeometry(0.19,16,12),paper(K.W?'#f1f3f8':C[i%6])); m.position.set(x+Math.cos(a)*r,0.52+R()*0.16,z+Math.sin(a)*r*0.78); m.castShadow=true; g.add(m);} };

export const S2party=(g)=>{ const q=(n,h,x,z,f)=>guest(g,n,h,x,0.09,z,f,0);
  q('g06',1.65,-6.0,19.2,1); q('g01',1.95,-5.1,18.0,1); q('g09',3.8,-4.0,17.0,1); q('g08',3.5,-1.9,17.0,-1); q('g12',1.9,-0.75,17.9,-1); q('g04',1.7,0.3,19.2,-1);
  parcelsOpen(g,-3.1,20.1); confetti(g,-8.4,2.4,1.2,5.4,16,21.2,140); streamer(g,-6.6,4.7,18.4,ROSE,1.7,1); streamer(g,0.2,4.8,18.4,GOLD,1.6,-1); streamer(g,-5.2,5.0,17.4,SKY,1.3,-1); streamer(g,1.4,4.6,19,LILAC,1.6,1); };

const crate=(q,x,z,c,kind)=>{ put(q,box(-0.4,0,0.4,0.42),'#c98f5f',z,0,x,0.5); put(q,box(-0.4,0.17,0.4,0.22),'#a8734a',z+0.27,0,x,0.03); const R=rng(Math.round(x*50+z*9)+90); for(let i=0;i<8;i++) put(q,circlePts(0.12+R()*0.04,i+3,12),kind==='mix'?[ROSE,GOLD,MINT,SKY,LILAC][i%5]:c,z-0.15+(i%3)*0.17,0.46+(i%2)*0.09,x-0.3+(i%4)*0.2,0.05); };
const tub=(q,x,z,c)=>{ put(q,[[-0.26,0],[0.26,0],[0.34,0.45],[-0.34,0.45]],'#d98a63',z,0,x,0.3); for(let i=0;i<5;i++) put(q,blob(0,0,0.22,0.19,i+5,12,0.12),i%2?'#6fae72':'#5a9a64',z+0.02*i,0.6+(i%2)*0.16,x-0.26+i*0.13,0.05); for(let i=0;i<4;i++) put(q,circlePts(0.09,i+2,9),i%2?CREAM:c,z+0.14,0.62+(i%2)*0.18,x-0.22+i*0.15,0.04); };
const sign=(q,x,z,c)=>{ put(q,[[-0.3,0],[0.3,0],[0.24,0.85],[-0.24,0.85]],CREAM,z,0,x,0.05).rotation.x=-0.16; put(q,[[-0.22,0.12],[0.22,0.12],[0.18,0.75],[-0.18,0.75]],c,z+0.05,0,x,0.03).rotation.x=-0.16; };
const lantern=(q,x,z)=>{ put(q,box(-0.05,0,0.05,2.3),PLUM,z,0,x,0.1); put(q,[[-0.17,0],[0.17,0],[0.22,0.42],[-0.22,0.42]],'#ffe3a0',z,2.25,x,0.3,paper('#ffe3a0',{extra:{emissive:'#ffc050',emissiveIntensity:0.95}})); put(q,[[-0.3,0],[0.3,0],[0,0.26]],PLUM,z,2.67,x,0.32); };
/** what stands before a shop: a doorstep in its awning's colour that runs out into the street, and its wares */
const front=(g,[x,z,r,w,,wall,roof,trim],i)=>{ const q=new THREE.Group(); q.position.set(x,0.09,z); q.rotation.y=r; g.add(q);
  // the mat: striped like the awning, with a round end, lying over the stones
  const n=5,W0=w*0.72; for(let k=0;k<n;k++){ const a=-W0/2+W0*k/n,b=a+W0/n,e=u=>1.15+0.42*Math.sqrt(Math.max(0,1-(2*u/W0)**2)); flat(q,[[a,0.3],[b,0.3],[b,e(b)],[(a+b)/2,e((a+b)/2)],[a,e(a)]],0.02,k%2?CREAM:roof,0.02); }
  const s=i<5?1:-1; [()=>{crate(q,s*1.15,0.75,GOLD,'mix');},()=>{tub(q,-s*1.05,0.7,ROSE); tub(q,s*1.1,0.7,GOLD);},()=>{crate(q,s*1.05,0.7,ORANGE); sign(q,-s*1.1,0.85,trim);},()=>{tub(q,s*1.05,0.7,LILAC);},()=>{sign(q,s*1.0,0.9,trim);}][i%5](); };
export const lanterns=(g)=>{ for(const [x,z] of [[-7.3,19.9],[1.3,19.9],[-7.5,14.9],[1.5,14.9]]){ lantern(g,x,z); pool(g,x,0.1,z+0.2,1.7,'#ffb84e',0.55);} };

/* the ball bath in the garden: large, on the open lawn south of the maypole */
export const bigBath=(g)=>{ const x=-24.3,z=21.4,C=[ROSE,GOLD,MINT,SKY,LILAC,ORANGE],R=rng(12); const q=(r,y,c,d)=>flat(g,blob(x,z,r,r*0.82,71,56,0.01),y,c,d); q(2.75,0.4,'#d9546a',0.36); q(2.5,0.42,CREAM,0.03); for(let i=0;i<150;i++){const a=R()*TAU,r=Math.sqrt(R())*2.25; const m=new THREE.Mesh(new THREE.SphereGeometry(0.19,14,10),paper(C[i%6])); m.position.set(x+Math.cos(a)*r,0.5+R()*0.22,z+Math.sin(a)*r*0.8); m.castShadow=true; g.add(m);} for(const [a,b] of [[-21.0,20.8],[-20.6,22.7],[-27.6,22.2]]){const m=new THREE.Mesh(new THREE.SphereGeometry(0.19,14,10),paper(C[Math.floor(R()*6)])); m.position.set(a,0.22,b); m.castShadow=true; g.add(m);} };

export function WsqW(g){ K.setWhite?.(true); S2(g); K.setWhite?.(false); }
export function WsqC(g){ S2(g); }
