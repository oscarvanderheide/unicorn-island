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

/* ---------- four ways to end the town square ---------- */
const Q=(g,x,y,z,ry=0,rz=0,s=1)=>{ const q=new THREE.Group(); q.position.set(x,y,z); q.rotation.set(0,ry,rz,'YXZ'); q.scale.setScalar(s); g.add(q); return q; };
const LITW=()=>paper('#ffd98a',{extra:{emissive:'#ffb552',emissiveIntensity:0.6}});
const block=(q,w,h,d,c,y=0)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w-0.04,h,d),paper(K.W?'#e6e9f1':c)); b.position.set(0,y+h/2,-d/2-0.05); b.castShadow=b.receiveShadow=true; q.add(b); put(q,box(-w/2,0,w/2,h),c,0,y,0,0.1); };
const wnd=(q,x,y,z,w,h,round,lit)=>{ const f=round?circlePts(w/2+0.09,9,26):[[-w/2-0.08,-0.08],[w/2+0.08,-0.08],[w/2+0.08,h*0.75],[0,h+0.2],[-w/2-0.08,h*0.75]], n=round?circlePts(w/2,9,26):[[-w/2,0],[w/2,0],[w/2,h*0.72],[0,h+0.06],[-w/2,h*0.72]]; put(q,f,CREAM,z,y,x,0.06); const on=!K.W||lit; const m=put(q,n,K.W&&!lit?'#8f97b0':'#ffd98a',z+0.04,y,x,0.04,on?LITW():null); if(K.W) m.material=lit?[LITW(),paper('#fff4e2')]:[paper('#8f97b0'),paper('#cfd4de')]; put(q,box(-0.025,round?-w/2:0,0.025,round?w/2:h),CREAM,z+0.08,y,x,0.02); };
const arc=(cx,cy,r,a0,a1,n=20)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n; return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];});
const steps=(g,x,z,w,n,h=0.17,d=0.42,c='#f7dcc4')=>{ for(let i=0;i<n;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(w-i*0.32,h,(n-i)*d),paper(K.W?'#eef0f6':i%2?CREAM:c)); m.position.set(x,h*(i+0.5)+0.02,z+(n-i)*d/2); m.castShadow=m.receiveShadow=true; g.add(m);} };
const hedge=(g,x0,x1,z,h=1.1)=>{ for(let i=0,n=Math.round((x1-x0)/0.34);i<=n;i++) put(g,blob(0,0,0.42,h*0.56,i+31,14,0.1),i%2?'#5f9e6b':'#74b079',z+(i%2)*0.1,h*0.5,x0+(x1-x0)*i/n,0.08); };
const pots=(g,list)=>{ for(const [x,z,c] of list) tub(g,x,z,c); };

/** 1: the town hall. Its clock has a face; the hands are its moustache. A little parade goes round on the balcony */
export function E1(g0){ const g=Q(g0,-3,0,6.6,0,0,0.9); g.position.x+=2.7; g.position.z-=5.94; const q=Q(g,-3,0,6.6);
  steps(g,-3,6.6,4.6,4);
  const b=Q(q,0,0.66,0); block(b,6.0,2.5,1.6,'#f3dcb4'); 
  for(const x of [-2.75,-1.25,1.25,2.75]) { put(b,box(-0.16,0,0.16,2.4),CREAM,0.22,0,x,0.2); put(b,box(-0.24,0,0.24,0.18),CREAM,0.28,0,x,0.24); put(b,box(-0.24,2.24,0.24,2.42),CREAM,0.28,0,x,0.24);} 
  put(b,[[-0.8,0],[0.8,0],[0.8,1.25],...arc(0,1.25,0.8,0,Math.PI)],PLUM,0.12); put(b,[[-0.68,0],[-0.03,0],[-0.03,1.9],...arc(0,1.25,0.68,Math.PI*0.52,Math.PI)],'#4f8fb8',0.2); put(b,[[0.03,0],[0.68,0],...arc(0,1.25,0.68,0,Math.PI*0.48)],'#4f8fb8',0.2); for(const x of [-0.16,0.16]) put(b,circlePts(0.07,3,10),GOLD,0.28,0.95,x);
  for(const x of [-2,2]) wnd(b,x,0.75,0.1,0.7,1.05);
  put(b,box(-3.15,0,3.15,0.2),CREAM,0.3,2.5,0,0.5); for(let i=0;i<19;i++) put(b,box(-0.05,0,0.05,0.42),CREAM,0.62,2.7,-2.97+i*0.33,0.06); put(b,box(-3.1,0,3.1,0.1),ROSE,0.62,3.1,0,0.12);
  // the parade that comes out of the two little doors
  for(const x of [-2.1,2.1]){ const d=Q(b,x,2.68,-0.1); block(d,1.35,1.25,1.0,'#efb7a4'); put(d,[[-0.85,0],[0.85,0],[0,0.75]],'#cc4f55',0.12,1.25); put(d,[[-0.34,0],[0.34,0],[0.34,0.6],...arc(0,0.6,0.34,0,Math.PI)],PLUM,0.1); }
  guest(b,'g02',0.72,-1.25,2.72,0.42,1); guest(b,'g01',0.85,-0.45,2.72,0.42,1); guest(b,'g12',0.75,0.4,2.72,0.42,1); guest(b,'g04',0.75,1.25,2.72,0.42,1);
  const t=Q(b,0,2.6,-0.3); block(t,2.3,3.1,1.5,'#f3dcb4'); 
  put(t,[[-1.5,0],[1.5,0],[0.16,1.6],[-0.16,1.6]],'#3f9c8b',0.14,3.1,0,0.12); for(let i=0;i<9;i++) put(t,circlePts(0.18,i+3,12),CREAM,0.22,3.1,-1.4+i*0.35,0.05); put(t,box(-0.03,0,0.03,0.6),PLUM,0.1,4.65); put(t,circlePts(0.16,5,16),GOLD,0.14,5.25);
  const c=Q(t,0,1.95,0.14); put(c,circlePts(1.02,41,44),GOLD); put(c,circlePts(0.88,42,44),'#fff6e2',0.07); for(let i=0;i<12;i++){const a=i/12*TAU; put(c,circlePts(i%3?0.04:0.07,i+2,9),i%3?PLUM:ROSE,0.13,Math.cos(a)*0.74,Math.sin(a)*0.74,0.03);} 
  for(const x of [-0.27,0.27]){ put(c,circlePts(0.19,7,18),K.W?'#f1f3f8':'#ffffff',0.13,0.29,x,0.03); if(K.W) put(c,box(-0.17,-0.03,0.17,0.03),'#8f97b0',0.17,0.27,x,0.03).material=[paper('#8f97b0'),paper('#8f97b0')]; else put(c,circlePts(0.1,8,12),PLUM,0.17,0.25,x+0.03,0.03);} 
  for(const [s,r] of [[-1,0.22],[1,-0.3]]){ const h=Q(c,0,-0.12,0.2,0,K.W?-s*0.75:r,1.3); put(h,[[0,-0.07],[s*0.28,-0.15],[s*0.52,-0.02],[s*0.68,0.17],[s*0.42,0.1],[s*0.18,0.1],[0,0.07]].sort(()=>0),'#7a4a32',0,0,0,0.04);} put(c,circlePts(0.11,6,14),ROSE,0.26,-0.03); put(c,arc(0,-0.3,0.2,Math.PI*1.1,Math.PI*1.9).concat(arc(0,-0.26,0.2,Math.PI*1.9,Math.PI*1.1)),PLUM,0.13);
  for(const x of [-1.5,1.5]) for(const y of [1.1]) void 0; pots(g,[[-5.7,8.0,ROSE],[-0.3,8.0,GOLD]]); }

/** 2: the little theatre. The curtain is half open: there is a paper sea behind it */
export function E2(g0){ const g=Q(g0,-0.3,0,0.64,0,0,0.9); const q=Q(g,-3,0,6.4); const D=1.9;
  block(q,6.4,0.62,0.3,'#b9795f'); const fl=new THREE.Mesh(new THREE.BoxGeometry(5.6,0.1,D+1.2),paper(K.W?'#eef0f6':'#c98f5f')); fl.position.set(0,0.66,0.35); fl.receiveShadow=fl.castShadow=true; q.add(fl); put(q,box(-2.8,0,2.8,0.62),'#a8734a',0.93,0,0,0.08); for(let i=0;i<7;i++){ const x=-2.3+i*0.77; put(q,arc(0,0,0.2,0,Math.PI,10),GOLD,1.02,0.66,x,0.08,LITW()); }
  steps(g,-3,7.4,1.7,3,0.19);
  // the backdrop: night sea with a moon and a paper boat
  put(q,box(-2.5,0,2.5,4.3),'#3b4c92',-1.0,0.7); put(q,circlePts(0.52,9,30),'#ffe9a8',-0.93,3.2,0.95,0.04,LITW()); for(const [x,y] of [[-1.5,3.3],[-0.6,3.65],[0.1,3.1],[1.7,2.5],[-1.9,2.6]]) put(q,Array.from({length:10},(_,i)=>[Math.sin(i/10*TAU)*(i%2?0.05:0.12),Math.cos(i/10*TAU)*(i%2?0.05:0.12)]).reverse(),'#fff4c8',-0.93,y,x,0.03);
  const wave=(z,y,c,o)=>{ const p=[[-2.6,-1]]; p.push([2.6,-1]); for(let i=26;i>=0;i--){ const x=-2.6+i*0.2; p.push([x,Math.abs(Math.sin(x*2.2+o))*0.26]); } put(q,p,c,z,y); }; wave(-0.72,1.75,'#4f8fb8',0); { const s=Q(q,-0.45,1.7,-0.55,0,0.08); put(s,[[-0.62,0.3],[0.62,0.3],[0.38,-0.1],[-0.38,-0.1]],ROSE); put(s,box(-0.03,0.3,0.03,1.3),PLUM); put(s,[[0.06,0.42],[0.62,0.5],[0.06,1.25]],CREAM); } wave(-0.42,1.5,'#6aa9dd',0.7); wave(-0.15,1.25,'#86bfe2',1.4);
  // the front: two towers, a bow with a sun on it
  for(const s of [-1,1]){ const c=Q(q,s*2.85,0,0.35); put(c,box(-0.42,0,0.42,4.4),'#7b62c4',0,0,0,0.5); put(c,box(-0.28,0.8,0.28,4.1),'#a98be0',0.3); for(let i=0;i<4;i++) put(c,circlePts(0.15,i+3,14),GOLD,0.36,1.25+i*0.8,0,0.04,LITW()); put(c,[[-0.6,0],[0.6,0],[0,1.2]],ROSE,0.1,4.4,0,0.4); put(c,circlePts(0.14,3,12),GOLD,0.2,5.65); }
  put(q,[[-2.6,0],...arc(0,-0.25,1.75,Math.PI,0).map(([x,y])=>[x*1.35,y*0.36]).reverse().reverse(),[2.6,0],[2.6,0.7],...arc(0,0.7,2.6,0,Math.PI,26).map(([x,y])=>[x,0.7+(y-0.7)*0.52]),[-2.6,0.7]],'#cc4f55',0.45,3.95,0,0.3); { const s=Q(q,0,5.15,0.85); for(let i=0;i<12;i++){ const r=Q(s,0,0,0,0,i/12*TAU); put(r,[[-0.12,0.4],[0.12,0.4],[0,0.82]],i%2?ORANGE:GOLD);} put(s,circlePts(0.46,8,28),GOLD,0.05,0,0,0.06,LITW()); for(const x of [-0.15,0.15]) put(s,circlePts(0.05,3,9),PLUM,0.13,0.08,x); put(s,arc(0,-0.02,0.2,Math.PI*1.12,Math.PI*1.88).concat(arc(0,0.05,0.2,Math.PI*1.88,Math.PI*1.12)),PLUM,0.13); }
  // curtains, pulled aside
  for(const s of [-1,1]) for(let i=0;i<6;i++){ const u=i/6, top=s*(2.4-u*1.5), bot=s*(2.45-u*0.75); put(q,[[top-0.17,3.3],[top+0.17,3.3],[bot+0.13+s*0.02,1.35],[bot+0.2,0],[bot-0.2,0],[bot-0.13+s*0.02,1.35]].map(a=>a),i%2?'#d9546a':'#c2435a',0.2+(i%2)*0.07,0.72); }
  for(let i=0;i<9;i++) put(q,arc(0,0,0.3,Math.PI,TAU,10),i%2?'#d9546a':'#c2435a',0.42,4.0,-2.28+i*0.57,0.06);
  for(const s of [-1,1]) put(q,circlePts(0.13,5,14),GOLD,0.42,2.05,s*2.0); }

/** 3: the fairy's own house: four boxes that never quite agreed, and a chimney with the hiccups */
export function E3(g,lit){ const q=Q(g,-3,0,6.9);
  hedge(g,-6.3,-4.9,6.9,1.3); hedge(g,-1.1,0.4,6.9,1.3);
  steps(g,-3,6.95,1.9,3,0.17,0.4);
  const a=Q(q,0,0.4,0,0,0.02); block(a,3.5,2.1,2.0,'#f2b8cf'); 
  put(a,[[-0.55,0],[0.55,0],[0.6,1.0],...arc(0,1.0,0.58,0,Math.PI)],CREAM,0.1); const door=put(a,[[-0.44,0],[0.44,0],[0.48,1.0],...arc(0,1.0,0.47,0,Math.PI)],'#7b62c4',0.16); if(lit) door.material=[paper('#7b62c4'),paper('#fff4e2')]; put(a,circlePts(0.07,3,10),GOLD,0.23,0.75,0.28); put(a,Array.from({length:10},(_,i)=>[Math.sin(i/10*TAU)*(i%2?0.08:0.18),Math.cos(i/10*TAU)*(i%2?0.08:0.18)]).reverse(),GOLD,0.23,1.15,0,0.03);
  wnd(a,-1.15,1.2,0.1,0.66,0,true,lit); wnd(a,1.15,1.2,0.1,0.66,0,true,lit);
  const b=Q(a,-0.22,2.1,0.12,0,-0.07); put(b,box(-2.0,-0.08,2.0,0.1),CREAM,0.12,0,0,0.3); block(b,3.7,1.7,2.0,'#b7dcc9'); wnd(b,-1.05,0.6,0.1,0.55,0.75,false,lit);
  // the balcony she waves from
  put(b,[[-0.42,0.1],[0.62,0.1],[0.62,1.05],...arc(0.1,1.05,0.52,0,Math.PI)],PLUM,0.1); put(b,[[-0.34,0.1],[0.54,0.1],[0.54,1.05],...arc(0.1,1.05,0.44,0,Math.PI)],'#ffd98a',0.15,0,0,0.03,LITW()); const bal=new THREE.Mesh(new THREE.BoxGeometry(1.9,0.12,0.8),paper(K.W?'#eef0f6':CREAM)); bal.position.set(0.1,0.08,0.5); bal.castShadow=true; b.add(bal); for(let i=0;i<7;i++) put(b,box(-0.04,0,0.04,0.45),ROSE,0.86,0.12,-0.74+i*0.28,0.05); put(b,box(-0.88,0,1.08,0.1),ROSE,0.88,0.55,0,0.08);
  wnd(b,1.35,0.75,0.1,0.5,0,true,lit);
  const c=Q(b,0.3,1.7,0.1,0,0.11); put(c,box(-1.75,-0.08,1.75,0.1),CREAM,0.12,0,0,0.3); block(c,2.9,1.1,1.8,'#f8d68a'); wnd(c,-0.62,0.3,0.1,0.5,0.55,false,lit); wnd(c,0.62,0.3,0.1,0.5,0.55,false,lit);
  // the roof: a tall hat that has fallen over a bit
  put(c,[[-1.95,0],[1.95,0],[1.25,0.75],[0.75,1.7],[0.95,2.25],[1.55,2.35],[0.7,2.75],[0.1,2.2],[-0.5,1.2],[-1.2,0.55]],'#7b62c4',0.18,1.1,0,0.4); for(let i=0;i<10;i++) put(c,circlePts(0.21,i+3,14),i%2?'#a98be0':CREAM,0.42,1.1,-1.8+i*0.4,0.05); put(c,Array.from({length:10},(_,i)=>[Math.sin(i/10*TAU)*(i%2?0.13:0.3),Math.cos(i/10*TAU)*(i%2?0.13:0.3)]).reverse(),GOLD,0.4,3.3,1.55,0.06); for(const [x,y] of [[-0.75,1.5],[0.2,1.75],[0.35,2.75],[0.75,1.55]]) put(c,circlePts(0.11,3,12),GOLD,0.42,y,x,0.03);
  // the chimney hiccups: a puff of paper scraps
  { const h=Q(b,-1.45,1.6,-0.3,0,0.2); put(h,box(-0.22,0,0.22,1.5),'#ee9a5c',0,0,0,0.4); put(h,box(-0.3,1.4,0.3,1.6),CREAM,0.05,0,0,0.5); if(!K.W||lit){ const R=rng(9); for(let i=0;i<26;i++){ const u=i/26; const m=put(h,i%3?circlePts(0.07+R()*0.06,i+2,9):box(-0.07,-0.05,0.07,0.05),K.W?'#eef0f6':[ROSE,SKY,GOLD,MINT,LILAC,ORANGE][i%6],0.1+R()*0.3,1.8+u*1.5,(R()-0.5)*(0.3+u*1.5)-u*0.5,0.03); m.rotation.z=R()*3; } } }
  if(!K.W) { pool(g,-3,0.1,8.4,2.2,'#ffb84e',0.5); pots(g,[[-4.6,7.9,ROSE],[-1.35,7.9,GOLD]]); } else pool(g,-3,0.1,8.4,2.2,'#ffb84e',0.5); }

/** 4: the fountain, and steps up both sides to a look-out over the sea */
export function E4(g){ const q=Q(g,-3,0,6.0); const S='#f3dcc6',S2c='#e7c6ae';
  const t=new THREE.Mesh(new THREE.BoxGeometry(6.6,1.5,1.5),paper(K.W?'#e6e9f1':S2c)); t.position.set(0,0.75,-0.4); t.castShadow=t.receiveShadow=true; q.add(t); 
  put(q,box(-3.3,0,3.3,0.16),CREAM,0.38,1.46,0,0.2); for(let i=0;i<17;i++) if(Math.abs(-3.1+i*0.39)<1.9) put(q,[[-0.08,0],[0.08,0],[0.05,0.25],[0.1,0.45],[-0.1,0.45],[-0.05,0.25]],CREAM,0.4,1.62,-3.1+i*0.39,0.08); put(q,box(-1.95,0,1.95,0.12),CREAM,0.4,2.07,0,0.16);
  for(const s of [-1,1]) for(let i=0;i<7;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(1.25,1.5-i*0.21,0.42),paper(K.W?'#eef0f6':i%2?CREAM:S)); m.position.set(s*(2.62-0.0*i),(1.5-i*0.21)/2,0.5+i*0.4); m.castShadow=m.receiveShadow=true; q.add(m); }
  for(const s of [-1,1]){ put(q,box(-0.05,0,0.05,2.4),PLUM,0.3,1.5,s*1.9,0.1); put(q,[[-0.2,0],[0.2,0],[0.26,0.5],[-0.26,0.5]],'#ffe3a0',0.3,3.9,s*1.9,0.3,LITW()); put(q,[[-0.36,0],[0.36,0],[0,0.3]],PLUM,0.32,4.4,s*1.9,0.32); }
  // an arch of flowers at the top: the sea and the castle in it
  for(let i=0;i<=26;i++){ const a=Math.PI*i/26; put(q,blob(0,0,0.3,0.27,i+3,12,0.12),i%2?'#5f9e6b':'#74b079',-0.7+(i%2)*0.1,3.1+Math.sin(a)*2.3,Math.cos(a)*1.75,0.08); if(i%2) put(q,circlePts(0.14,i+2,10),[ROSE,GOLD,CREAM,LILAC][(i>>1)%4],-0.5,3.1+Math.sin(a)*2.3,Math.cos(a)*1.75,0.05);} for(const s of [-1,1]) for(let i=0;i<5;i++) put(q,blob(0,0,0.28,0.27,i+50,12,0.12),i%2?'#5f9e6b':'#74b079',-0.7,1.75+i*0.32,s*1.75,0.08);
  // the fountain: a fish on a dish, water of paper strips
  const f=Q(q,0,0,2.0); flat(g,blob(-3,8.0,1.75,1.35,61,44,0.01),0.5,S,0.48); flat(g,blob(-3,8.0,1.5,1.12,62,44,0.01),0.52,'#6fb6dc',0.02); put(f,[[-0.35,0],[0.35,0],[0.2,0.9],[0.24,1.3],[-0.24,1.3],[-0.2,0.9]],S,0,0.45); put(f,[[-0.95,0.3],[0.95,0.3],[0.6,0],[-0.6,0]],CREAM,0.02,1.7,0,0.5); { const h=Q(f,0,2.0,0,0,0.5); put(h,[[-0.55,0.05],[-0.3,0.34],[0.12,0.36],[0.45,0.14],[0.85,0.42],[0.75,0.05],[0.85,-0.3],[0.45,-0.04],[0.05,-0.24],[-0.35,-0.2]].reverse(),ORANGE,0,0.4,0,0.14); put(h,circlePts(0.06,3,10),PLUM,0.12,0.5,-0.3); }
  if(1){ const w=(x0,x1,y0,h,k)=>{ const p=[],r=[]; for(let i=0;i<=16;i++){ const u=i/16,x=x0+(x1-x0)*u,y=y0+h*4*u*(1-u)-u*(y0-0.55); p.push([x-0.06,y]); r.unshift([x+0.06,y+0.05]); } put(f,[...p,...r],k%2?'#bfe4f5':'#8fcbe8',0.1+k*0.12,0,0,0.03); }; w(-0.2,-1.1,2.9,0.5,0); w(0.2,1.1,2.9,0.5,1); w(-0.1,-0.65,2.9,0.75,2); w(0.1,0.65,2.9,0.75,3); } }

/** the maypole on the square, in the place where the cups stood */
export function pole(g0,x0=-3,z0=13.6,k=1){ const x=0,z=0,g=Q(g0,x0,0,z0,0,0,k); put(g,box(-0.09,0,0.09,4.2),CREAM,z,0,x,0.16); for(let i=0;i<9;i++) put(g,[[-0.1,0],[0.1,0.16],[0.1,0.32],[-0.1,0.16]],ROSE,z+0.09,0.2+i*0.44,x,0.03); put(g,circlePts(0.26,5,20),GOLD,z+0.05,4.35,x,0.1); flat(g,blob(x,z,0.7,0.55,8,26,0.02),0.2,'#9ccb7c',0.1);
  for(let i=0;i<6;i++){ const a=i/6*TAU+0.3, X=x+Math.cos(a)*1.9, Z=z+Math.sin(a)*1.35, c=[ROSE,SKY,GOLD,MINT,LILAC,ORANGE][i]; const A=new THREE.Vector3(x,4.1,z),B=new THREE.Vector3(X,1.0,Z); const cu=new THREE.QuadraticBezierCurve3(A,new THREE.Vector3((x+X)/2,2.0,(z+Z)/2),B); const P=cu.getPoints(14),v=[],ix=[]; P.forEach(p=>v.push(p.x-0.05,p.y,p.z,p.x+0.05,p.y,p.z)); for(let k=0;k<14;k++){const b=k*2; ix.push(b,b+1,b+2,b+1,b+3,b+2);} const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.Float32BufferAttribute(v,3)); ge.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(v.length/3*2),2)); ge.setIndex(ix); ge.computeVertexNormals(); g.add(new THREE.Mesh(ge,paper(K.W?'#f1f3f8':c,{side:THREE.DoubleSide}))); } }

/** 3: the street goes round a corner */
export function N3(g){ const c=c=>c;
  for(let i=0;i<60;i++){ const u=i/60, x=-5.4+((i*37)%60)/60*8.4, z=2.6+u*5.2; flat(g,blob(x,z,0.33,0.27,i+4,9,0.05),0.05+(i%3)*0.002,['#f7d3bf','#e9ab9b','#f3c4ae'][i%3],0.02); } flat(g,box(-6.3,2.0,4.2,8.2),0.035,'#efb9a4',0.03);
  H2(g,-5.75,7.0,0.62,2.7,3,'#f7b99a','#7b62c4',GOLD,'step'); H2(g,-4.0,4.9,0.36,2.6,2,'#b5d2ee','#cc4f55',MINT,'gable'); H2(g,-1.6,3.5,0.16,2.6,3,'#cdb7ee','#3f9c8b',ROSE,'mans'); H2(g,1.0,2.6,0.0,2.6,2,'#f8d68a','#dd7d3e',SKY,'gable');
  const L=(x,z)=>{ lantern(g,x,z); pool(g,x,0.1,z+0.3,2.0,'#ffb84e',0.75); }; L(-0.55,6.2); lamps(g,[-4.6,4.6,6.4],[0.9,4.9,5.6],9,0.6); }
const H2=(g,x,z,rot,w,floors,wall,roof,trim,shape)=>K.house(g,{x,z,rot,w,floors,wall,roof,trim,shape,shop:true});

/** 4: a clock tower one walks under: the sea in the arch, the ride goes by behind */
export function N4(g0){ const g=Q(g0,-0.3,0,0.64,0,0,0.9); const q=Q(g,-3,0,6.4); const W='#f3dcb4';
  // two legs and what they carry
  for(const s of [-1,1]){ const l=Q(q,s*1.62,0,0); block(l,1.05,3.2,1.7,W); put(l,box(-0.62,0,0.62,0.35),CREAM,0.1,0,0,0.3); wnd(l,0,1.55,0.1,0.42,0.7); }
  const face=[[-2.15,3.0],[-1.1,3.0]]; for(let i=0;i<=20;i++){const a=Math.PI-Math.PI*i/20; face.push([Math.cos(a)*1.1,2.15+Math.sin(a)*1.1]);} put(q,[[-2.15,2.1],[-1.1,2.1],...arc(0,2.1,1.1,Math.PI,0,20),[2.15,2.1],[2.15,4.0],[-2.15,4.0]],W,0.03,0,0,0.16);
  for(let i=0;i<9;i++){ const a=Math.PI*(i+0.5)/9; const r=Q(q,Math.cos(a)*1.25,2.1+Math.sin(a)*1.25,0.14,0,a-Math.PI/2); put(r,[[-0.18,-0.16],[0.18,-0.16],[0.22,0.18],[-0.22,0.18]],i%2?CREAM:'#efb7a4'); }
  put(q,box(-2.35,0,2.35,0.2),CREAM,0.2,3.95,0,0.4); 
  const t=Q(q,0,4.1,-0.15,0,0.025); block(t,2.5,2.2,1.5,'#efb7a4'); put(t,[[-1.65,0],[1.65,0],[0.12,1.5],[-0.12,1.5]],'#4a7cb8',0.14,2.2,0,0.12); for(let i=0;i<10;i++) put(t,circlePts(0.18,i+3,12),CREAM,0.22,2.2,-1.55+i*0.345,0.05); put(t,circlePts(0.15,5,16),GOLD,0.14,3.8);
  const c=Q(t,0,1.1,0.14); put(c,circlePts(0.92,41,44),GOLD); put(c,circlePts(0.79,42,44),'#fff6e2',0.07); for(let i=0;i<12;i++){const a=i/12*TAU; put(c,circlePts(i%3?0.04:0.07,i+2,9),i%3?PLUM:ROSE,0.13,Math.cos(a)*0.65,Math.sin(a)*0.65,0.03);} { const h=Q(c,0,0,0.17,0,-0.9); put(h,[[-0.05,-0.1],[0.05,-0.1],[0.02,0.55],[-0.02,0.55]],PLUM); const m=Q(c,0,0,0.2,0,0.75); put(m,[[-0.06,-0.1],[0.06,-0.1],[0.03,0.4],[-0.03,0.4]],PLUM); put(c,circlePts(0.09,3,12),ROSE,0.25);} 
  // low walls to the houses, plants on them
  for(const s of [-1,1]){ const w=Q(g,-3+s*2.9,0,6.6); block(w,1.6,1.15,0.4,'#e7c6ae'); put(w,box(-0.85,0,0.85,0.14),CREAM,0.1,1.15,0,0.4); for(let i=0;i<5;i++) put(w,blob(0,0,0.24,0.22,i+5,12,0.12),i%2?'#5f9e6b':'#74b079',0.1,1.42,-0.6+i*0.3,0.08); }
  // through the arch: a little look-out over the water
  flat(g,box(-5.2,3.6,-0.8,8.4),0.05,'#efb9a4',0.03); put(g,box(-1.6,0,1.6,0.1),CREAM,4.0,0.85,-3,0.08); for(let i=0;i<9;i++) put(g,box(-0.05,0,0.05,0.86),CREAM,4.0,0,-4.5+i*0.375,0.06);
  if(1){ pool(g,-3,0.12,8.2,2.4,'#ffb84e',0.6); lantern(g,-5.0,8.0); lantern(g,-1.0,8.0); } }

/** the garden with the cups where the maypole was, and the maypole on the free lawn before it */
export function Cg(g){ const q=Q(g,-19.8+3*0.8,0,15.0-10.6*0.8,0,0,0.8); flatTeacups(q,true); pole(g,-17.6,21.4,0.52); }
export function Nil(g){}

/* ---------- the theatre in the jungle ---------- */
const WOODC='#a8734a';
const TX=11, TZ=32.6, star5=(r)=>Array.from({length:10},(_,i)=>[Math.sin(i/10*TAU)*(i%2?r*0.45:r),Math.cos(i/10*TAU)*(i%2?r*0.45:r)]).reverse();
const swell=(q,z,y,c,o,w=2.6)=>{ const p=[[-w,-1],[w,-1]]; for(let i=26;i>=0;i--){ const x=-w+i*w/13; p.push([x,Math.abs(Math.sin(x*2.2+o))*0.26]); } put(q,p,c,z,y); };
function TH(g,play){ const q=Q(g,TX,0,TZ);
  block(q,6.4,0.62,0.3,'#b9795f'); const fl=new THREE.Mesh(new THREE.BoxGeometry(5.6,0.1,3.1),paper(K.W?'#eef0f6':'#c98f5f')); fl.position.set(0,0.66,0.35); fl.receiveShadow=fl.castShadow=true; q.add(fl); put(q,box(-2.8,0,2.8,0.62),'#a8734a',0.93,0,0,0.08); for(let i=0;i<7;i++){ const x=-2.3+i*0.77; put(q,arc(0,0,0.2,0,Math.PI,10),GOLD,1.02,0.66,x,0.08,LITW()); }
  // the front: two towers, a bow with a sun on it
  for(const s of [-1,1]){ const c=Q(q,s*2.85,0,0.35); put(c,box(-0.42,0,0.42,4.4),'#7b62c4',0,0,0,0.5); put(c,box(-0.28,0.8,0.28,4.1),'#a98be0',0.3); for(let i=0;i<4;i++) put(c,circlePts(0.15,i+3,14),GOLD,0.36,1.25+i*0.8,0,0.04,LITW()); put(c,[[-0.6,0],[0.6,0],[0,1.2]],ROSE,0.1,4.4,0,0.4); put(c,circlePts(0.14,3,12),GOLD,0.2,5.65); }
  put(q,[[-2.6,0],...arc(0,-0.25,1.75,Math.PI,0).map(([x,y])=>[x*1.35,y*0.36]).reverse().reverse(),[2.6,0],[2.6,0.7],...arc(0,0.7,2.6,0,Math.PI,26).map(([x,y])=>[x,0.7+(y-0.7)*0.52]),[-2.6,0.7]],'#cc4f55',0.45,3.95,0,0.3); { const s=Q(q,0,5.15,0.85); for(let i=0;i<12;i++){ const r=Q(s,0,0,0,0,i/12*TAU); put(r,[[-0.12,0.4],[0.12,0.4],[0,0.82]],i%2?ORANGE:GOLD);} put(s,circlePts(0.46,8,28),GOLD,0.05,0,0,0.06,LITW()); for(const x of [-0.15,0.15]) put(s,circlePts(0.05,3,9),PLUM,0.13,0.08,x); put(s,arc(0,-0.02,0.2,Math.PI*1.12,Math.PI*1.88).concat(arc(0,0.05,0.2,Math.PI*1.88,Math.PI*1.12)),PLUM,0.13); }
  // curtains, pulled aside
  for(const s of [-1,1]) for(let i=0;i<6;i++){ const u=i/6, top=s*(2.4-u*1.5), bot=s*(2.45-u*0.75); put(q,[[top-0.17,3.3],[top+0.17,3.3],[bot+0.13+s*0.02,1.35],[bot+0.2,0],[bot-0.2,0],[bot-0.13+s*0.02,1.35]].map(a=>a),i%2?'#d9546a':'#c2435a',0.2+(i%2)*0.07,0.72); }
  for(let i=0;i<9;i++) put(q,arc(0,0,0.3,Math.PI,TAU,10),i%2?'#d9546a':'#c2435a',0.42,4.0,-2.28+i*0.57,0.06);
  for(const s of [-1,1]) put(q,circlePts(0.13,5,14),GOLD,0.42,2.05,s*2.0); 
  steps(g,TX,TZ+1.0,1.7,3,0.19); const Y=0.72;
  // leaves over the front, the wood behind
  const R=rng(17); for(const s of [-1,1]) for(let i=0;i<7;i++){ const l=Q(q,s*(3.0+R()*0.5),0.2+i*0.75,0.72,0,-s*(0.7+R()*0.7),0.8+R()*0.4); put(l,[[0,0],[0.22,0.35],[0.2,0.8],[0,1.2],[-0.2,0.8],[-0.22,0.35]],['#4c8a56','#5f9e6b','#3f7a4c'][i%3]); }
  for(let i=0;i<9;i++){ const a=Math.PI*(i+0.5)/9, l=Q(q,Math.cos(a)*2.9,4.45+Math.sin(a)*1.3,0.3,0,a-Math.PI/2,0.9); put(l,[[0,0],[0.22,0.35],[0.2,0.8],[0,1.2],[-0.2,0.8],[-0.22,0.35]],['#4c8a56','#5f9e6b','#3f7a4c'][i%3]); }
  // the clearing, the way to it from the doors with lanterns, log benches
  flat(g,blob(TX,TZ+3.9,5.2,3.4,33,52,0.03),0.03,'#e5c48e',0.02); flat(g,[[-1.4,30.6],[2.5,31.6],[6.5,33.6],[6.3,35.2],[2,33.4],[-1.8,32.0]].reverse(),0.028,'#e5c48e',0.02);
  for(const [x,z] of [[1.2,31.0],[5.2,32.2]]){ lantern(g,x,z); pool(g,x,0.06,z+0.3,1.6,'#ffb84e',0.6); }
  const log=(x,z,w)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(0.24,0.24,w,14),[paper('#a8734a'),paper('#e8c795'),paper('#e8c795')]); m.rotation.z=Math.PI/2; m.position.set(x,0.24,z); m.castShadow=m.receiveShadow=true; g.add(m); };
  log(TX-2.9,TZ+4.0,2.6); log(TX+2.9,TZ+4.0,2.6); log(TX-3.4,TZ+5.4,2.4); log(TX+3.4,TZ+5.4,2.4);
  pool(q,0,0.78,0.7,2.4,'#ffdf9a',0.7);
  play(q,Y,g); }
const back=(q,c)=>put(q,box(-2.5,0,2.5,4.3),c,-1.0,0.7);
const who=(q,n,h,x,Y,z,f=1,r=0)=>{ const m=guest(q,n,h,x,Y,z,f,r); return m; };
/** A: their own adventure, played by the others: the hippo is the unicorn with a carrot for a horn */
export function PA(g){ TH(g,(q,Y,G)=>{ back(q,'#3b4c92'); for(const [x,y] of [[-1.5,3.5],[0.3,3.8],[-0.6,3.2],[1.7,2.6],[-1.9,2.7]]) put(q,star5(0.13),'#fff4c8',-0.93,y,x,0.03);
  { const s=Q(q,1.05,3.35,-0.6); put(s,star5(0.55),GOLD,0,0,0,0.06,LITW()); put(q,box(-0.012,3.7,0.012,5),CREAM,-0.6,0,1.05,0.02); }
  swell(q,-0.75,1.7,'#4f8fb8',0); 
  // the boat, with a rope and a patch
  { const b=Q(q,-0.1,Y+0.42,0.05,0,0.04); who(b,'g13',1.45,0.05,0.12,-0.1,1); put(b,[[-0.07,0],[0.07,0],[0,0.5]],'#ee8a3a',0.02,1.24,0.3,0.05).rotation.z=-0.3; put(b,box(-0.05,0.42,0.05,0.56),'#6fae72',0.03,1.26,0.45).visible=false;
    who(b,'g01',1.35,-0.95,0.1,-0.12,1); { const w=Q(b,-0.78,1.12,-0.02); for(const [x,y,r] of [[-0.16,0.0,0.15],[-0.05,0.12,0.16],[0.1,0.1,0.13],[-0.3,-0.12,0.13],[-0.36,-0.3,0.11]]) put(w,circlePts(r,5,14),'#f0c24a',0,y,x,0.05); put(w,[[0,0],[-0.14,0.1],[-0.14,-0.1]],ROSE,0.06,0.1,-0.28); put(w,[[0,0],[0.14,0.1],[0.14,-0.1]],ROSE,0.06,0.1,-0.28); }
    who(b,'g04',1.2,1.0,0.1,-0.12,-1); { const w=Q(b,0.86,1.12,0.0); for(const [x,y,r] of [[0.12,0.05,0.15],[0.0,0.12,0.14],[0.24,-0.12,0.13],[0.28,-0.3,0.12]]) put(w,circlePts(r,5,14),'#6b3f2c',0,y,x,0.05); }
    put(b,[[-1.75,0.62],[1.75,0.62],[1.2,-0.3],[-1.2,-0.3]],'#c98f5f',0.3); put(b,box(-1.7,0.5,1.7,0.62),'#a8734a',0.36); put(b,box(0.4,0.02,0.85,0.34),CREAM,0.36); }
  swell(q,0.5,1.0,'#6aa9dd',0.7,2.3); swell(q,0.72,0.86,'#86bfe2',1.6,2.4); who(q,'g02',1.0,2.55,Y,0.95,-1); }); }
/** B: dress up, pull a rope, and they play it themselves */
export function PB(g){ TH(g,(q,Y,G)=>{ back(q,'#86bfe2'); put(q,circlePts(0.5,9,30),GOLD,-0.93,3.5,-1.3,0.04,LITW()); 
  { const c=Q(q,0.7,1.2,-0.75); for(const [x,w,h] of [[-1.0,0.7,1.7],[0,1.1,1.2],[1.0,0.7,2.0]]){ put(c,box(-w/2,0,w/2,h),'#cdb7ee',0,0,x); for(let i=0;i<3;i++) put(c,box(-w*0.12,0,w*0.12,0.18),'#cdb7ee',0,h,x+(i-1)*w*0.36); if(w<1) put(c,[[-0.45,0],[0.45,0],[0,0.7]],'#7b62c4',0.05,h+0.15,x); } put(c,[[-0.25,0],[0.25,0],[0.25,0.4],...arc(0,0.4,0.25,0,Math.PI)],PLUM,0.06); }
  swell(q,-0.55,0.95,'#7fc07a',0.4);
  // a dragon made of two of them under a cloth
  { const d=Q(q,1.15,Y,0.25); put(d,[[-0.9,0.25],[-1.0,0.95],[-0.5,1.35],[0.3,1.3],[0.95,0.9],[1.5,1.15],[1.2,0.45],[0.9,0.2]].reverse(),'#7fcabb'); for(let i=0;i<5;i++) put(d,[[-0.17,0],[0.17,0],[0,0.3]],ROSE,-0.02,1.28-Math.abs(i-1)*0.1,-0.5+i*0.33); put(d,circlePts(0.42,7,20),'#7fcabb',0.06,1.35,-0.95); put(d,circlePts(0.24,8,16),'#b7e3d6',0.12,1.22,-1.22); for(const x of [-1.05,-0.8]){ put(d,circlePts(0.12,3,14),'#ffffff',0.13,1.6,x); put(d,circlePts(0.055,3,10),PLUM,0.17,1.6,x-0.02);} for(const x of [-0.6,-0.3,0.4,0.7]) put(d,box(-0.09,0,0.09,0.35),'#8a8fa8',-0.05,0,x); }
  put(q,[[-0.2,0],[0.2,0],[0.25,0.24],[0.11,0.12],[0,0.29],[-0.11,0.12],[-0.25,0.24]],GOLD,0.76,Y+1.1,-1.02).rotation.z=-0.1; put(q,[[-0.1,0.85],[-0.32,0.8],[-0.5,0.02],[-0.12,0.05]],ROSE,0.62,Y,-1.0);
  // ropes with a picture each: sun, moon, wave, castle
  for(const [i,x] of [2.95,3.3,3.65,4.0].entries()){ const r=Q(q,x+0.5,0,1.0); put(r,box(-0.02,1.15,0.02,4.6),CREAM,0,0,0,0.03); put(r,circlePts(0.21,4,20),[GOLD,LILAC,SKY,ROSE][i],0.03,1.1,0,0.05); put(r,i===0?circlePts(0.09,3,12):i===1?[[0.05,0.13],[-0.08,0.09],[-0.12,0],[-0.08,-0.09],[0.05,-0.13],[-0.02,0]].reverse():i===2?[[-0.13,-0.05],[0.13,-0.05],[0.08,0.05],[0.02,-0.01],[-0.04,0.06]]:[[-0.1,-0.1],[0.1,-0.1],[0.1,0.1],[0.04,0.04],[0,0.1],[-0.04,0.04],[-0.1,0.1]],'#fffaf0',0.07,1.1,0,0.02);} put(q,box(3.2,0,4.75,0.14),WOODC,1.0,4.5,0,0.14); for(const x of [3.2,4.75]) put(q,box(x-0.07,0,x+0.07,4.6),WOODC,0.95);
  // the chest with clothes to dress up
  { const c=Q(q,-4.0,0,1.5); put(c,box(-0.75,0,0.75,0.7),'#c98f5f',0,0,0,0.6); put(c,box(-0.75,0.3,0.75,0.4),GOLD,0.32); put(c,[[-0.75,0],[0.75,0],[0.7,0.75],[-0.7,0.75]],'#a8734a',-0.4,0.7); for(const [x,k,h] of [[-0.45,ROSE,0.45],[-0.1,SKY,0.55],[0.3,LILAC,0.4]]) put(c,blob(0,0,0.26,h*0.6,6,14,0.14),k,-0.05,0.85,x); put(c,[[-0.3,0],[0.3,0],[0.34,0.3],[0.17,0.16],[0,0.36],[-0.17,0.16],[-0.34,0.3]],GOLD,0.05,1.05,0.42).rotation.z=-0.3; put(c,[[-0.16,0],[0.16,0],[0,0.62]],MINT,0.05,0.95,-0.5).rotation.z=0.3; } }); }
/** C: a play that keeps going wrong: the lion is the monster, and somebody (she) has the rain and the wind in hand */
export function PC(g){ TH(g,(q,Y,G)=>{ back(q,'#5b4f8f'); 
  { const c=Q(q,-1.25,Y,-0.55,0,0.13); put(c,box(-0.7,0,0.7,2.0),'#cfc6da'); for(let i=0;i<4;i++) put(c,box(-0.14,0,0.14,0.24),'#cfc6da',0,2.0,-0.56+i*0.37); put(c,[[-0.28,0],[0.28,0],[0.28,0.65],...arc(0,0.65,0.28,0,Math.PI)],PLUM,0.06); wnd(c,0,1.25,0.06,0.3,0.4); } 
  // the cloud on two strings and its rain of paper drops, straight on the lion
  { const c=Q(q,0.95,3.25,0.15); for(const [x,y,r] of [[-0.55,0,0.36],[0,0.16,0.46],[0.55,0,0.36],[0,-0.1,0.4]]) put(c,circlePts(r,7,22),'#e4e9f4',0,y,x); for(const x of [-0.4,0.4]) put(q,box(-0.012,3.4,0.012,5),CREAM,0.1,0,0.95+x,0.02); const R=rng(5); for(let i=0;i<22;i++) put(c,[[-0.05,0],[0,-0.09],[0.05,0],[0,0.14]].reverse(),['#7fb8e6','#a9d4f2'][i%2],0.1+R()*0.3,-0.45-R()*1.5,(R()-0.5)*1.25,0.02); }
  // the knight: the zebra with a pan on its head, behind a cardboard shield
  who(q,'g03',1.3,-0.75,Y,0.35,1); put(q,[[-0.3,0],[0.3,0],[0.24,0.28],[-0.24,0.28]],'#8a93a6',0.42,Y+1.18,-0.42); put(q,box(0,0,0.42,0.07),'#6c7486',0.44,Y+1.2,-0.95); put(q,[[-0.3,0.3],[0,0.4],[0.3,0.3],[0.26,-0.1],[0,-0.4],[-0.26,-0.1]].reverse(),'#d9546a',0.6,Y+0.6,-0.2); put(q,star5(0.15),GOLD,0.66,Y+0.62,-0.2);
  // the trap door, open, with two eyes; the wave that walked on by mistake
  put(q,box(-0.45,0,0.45,0.05),PLUM,1.0,Y+0.0,-1.9); { const w=Q(q,2.15,Y,0.75,0,-0.08); who(w,'g02',1.0,0.15,0,-0.1,-1); put(w,[[-0.7,0],[0.7,0],[0.75,0.45],[0.5,0.62],[0.3,0.45],[0.05,0.66],[-0.15,0.46],[-0.42,0.64],[-0.72,0.42]],'#6aa9dd',0.1); }
  for(const [i,x] of [3.45,3.95,4.45].entries()){ const r=Q(q,x,0,1.0); put(r,box(-0.02,1.15,0.02,4.6),CREAM,0,0,0,0.03); put(r,circlePts(0.23,4,20),[SKY,LILAC,GOLD][i],0.03,1.1,0,0.05); put(r,i===0?[[-0.07,0],[0,-0.1],[0.07,0],[0,0.16]].reverse():i===1?[[-0.13,-0.02],[0.05,-0.02],[0.05,-0.08],[0.15,0.02],[0.05,0.12],[0.05,0.06],[-0.13,0.06]]:[[0.03,0.14],[-0.09,-0.02],[-0.01,-0.02],[-0.04,-0.15],[0.09,0.02],[0.01,0.02]].reverse(),'#fffaf0',0.07,1.1,0,0.02);} put(q,box(3.2,0,4.75,0.14),WOODC,1.0,4.5,0,0.14); for(const x of [3.2,4.75]) put(q,box(x-0.07,0,x+0.07,4.6),WOODC,0.95); }); }
