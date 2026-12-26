// The garden's planting, paths and boardwalk as they were drawn for the pictures in ../regenboog-garden.md. A draft to copy shapes and places from, not to load:
// `R2` is the garden, `Edge2` the boardwalk (moved 12 west by `R1w`). Every shape here is a mesh of its own: in the game, merge what stands still.
// put(group, points, colour, z, y, x, thickness): a standing card; flat(group, points, height, colour, thickness): a lying one (kit.js card, slab)

export const put=(g,pts,c,z=0,y=0,x=0,t=0.06,mat=null)=>{const m=card(pts,t,mat&&!W?mat:P(c),W?paper('#cfd4de'):whiteEdge); m.position.set(x,y,z); g.add(m); return m;};
export const flat=(g,pts,y,c,d=0.02,mat=null)=>{const m=slab(pts,y,d,mat||P(c),W?paper('#cfd4de'):whiteEdge); g.add(m); return m;};
export const ring=(cx,cz,r0,r1,a0,a1,n=40)=>{const o=[]; for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([cx+Math.cos(a)*r1,cz+Math.sin(a)*r1]);} for(let i=n;i>=0;i--){const a=a0+(a1-a0)*i/n;o.push([cx+Math.cos(a)*r0,cz+Math.sin(a)*r0]);} return o;};
const TAU=Math.PI*2, ROSE='#e8798f',CREAM='#fff4e2',GOLD='#f0c04e',MINT='#7fcabb',SKY='#86bfe2',LILAC='#b79be3',ORANGE='#ee9a5c',LEAF='#9ccb7c',PLUM='#4a3550',WOOD='#b98a5c';
const box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const el=(cx,cy,rx,ry,n=20)=>Array.from({length:n},(_,i)=>[cx+Math.cos(i/n*TAU)*rx,cy+Math.sin(i/n*TAU)*ry]);
const Q=(g,x,y,z,ry=0,rz=0,s=1)=>{ const q=new THREE.Group(); q.position.set(x,y,z); q.rotation.set(0,ry,rz,'YXZ'); q.scale.setScalar(s); g.add(q); return q; };
const strip=(g,pts,w,y,c)=>{ const L=[],Rr=[]; pts.forEach(([x,z],i)=>{ const [a,b]=pts[Math.max(0,i-1)],[e,f]=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(e-a,f-b)||1,nx=-(f-b)/l*w/2,nz=(e-a)/l*w/2; L.push([x+nx,z+nz]); Rr.unshift([x-nx,z-nz]); }); flat(g,L.concat(Rr).reverse(),y,c,0.02); };
const lantern=(q,x,z)=>{ put(q,box(-0.05,0,0.05,2.3),PLUM,z,0,x,0.1); put(q,[[-0.17,0],[0.17,0],[0.22,0.42],[-0.22,0.42]],'#ffe3a0',z,2.25,x,0.3,paper('#ffe3a0',{extra:{emissive:'#ffc050',emissiveIntensity:0.95}})); put(q,[[-0.3,0],[0.3,0],[0,0.26]],PLUM,z,2.67,x,0.32); };
const walkPts=(pts,step)=>{ const o=[]; let left=0; for(let i=0;i+1<pts.length;i++){ const [a,b]=pts[i],[e,f]=pts[i+1],l=Math.hypot(e-a,f-b); let d=left; for(;d<l;d+=step) o.push([a+(e-a)*d/l,b+(f-b)*d/l]); left=d-l; } o.push(pts[pts.length-1]); return o; };
const arc=(cx,cy,r,a0,a1,n=20)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n; return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];});
const reeds=(g,x,z,s,k)=>{ const q=Q(g,x,0,z,0,0,s); const R=rng(k+3); for(let i=0;i<7;i++){ const l=Q(q,(i-3)*0.13+R()*0.06,0,(i%3)*0.08,0,(3-i)*0.09+(R()-0.5)*0.1); const h=0.8+R()*0.55; put(l,[[-0.05,0],[0.05,0],[0.02,h],[-0.02,h]],['#5f9e6b','#7fb070','#4c8a56'][i%3],0,0,0,0.03); if(i%2) put(l,el(0,h,0.065,0.17,12),'#9a6a45',0.03,0,0,0.05); } };
const rock=(g,x,z,s,k)=>{ const q=Q(g,x,0,z,0,0,s); put(q,blob(0,0.18,0.62,0.4,k+40,16,0.12),'#a99fb4',0,0,0,0.3); put(q,blob(0.5,0.08,0.38,0.25,k+60,14,0.12),'#c0b7c9',0.2,0,0,0.24); };
const scope=(g,x,z,r)=>{ const q=Q(g,x,0.05,z,r); put(q,box(-0.07,0,0.07,0.75),PLUM,0,0,0,0.14); put(q,box(-0.24,0,0.24,0.08),PLUM,0,0,0,0.4); const m=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.2,0.75,16),paper(GOLD)); m.rotation.set(Math.PI/2-0.15,0,0); m.rotation.x=-Math.PI/2+0.2; m.position.set(0,0.92,0); m.castShadow=true; q.add(m); };
const bench=(g,x,z,r,c=SKY)=>{ const q=Q(g,x,0.05,z,r); for(const e of [-0.6,0.6]) put(q,box(-0.05,0,0.05,0.34),PLUM,0,0,e,0.36); const s=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.07,0.42),paper(c)); s.position.y=0.37; s.castShadow=s.receiveShadow=true; q.add(s); for(let i=0;i<2;i++) put(q,box(-0.75,0,0.75,0.13),c,-0.2,0.5+i*0.19); };
const smooth=(pts,n=6)=>new THREE.CatmullRomCurve3(pts.map(([x,z])=>new THREE.Vector3(x,0,z)),true,'centripetal').getPoints(pts.length*n).slice(0,-1).map(p=>[p.x,p.z]);
const line=(pts,n=40)=>new THREE.CatmullRomCurve3(pts.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal').getPoints(n).map(p=>[p.x,p.z]);
const round=(g,x,z,r,y,c)=>flat(g,blob(x,z,r,r*0.92,7,44,0.01),y,c,0.02);
const ways=(g,list,rounds=[],y=0.02)=>{ for(const [p,w] of list) strip(g,line(p),w+0.26,y+0.004,PEDGE); for(const [x,z,r] of rounds) round(g,x,z,r+0.13,y+0.005,PEDGE); list.forEach(([p,w],i)=>strip(g,line(p),w,y+0.012+i*0.0015,PATH)); rounds.forEach(([x,z,r],i)=>round(g,x,z,r,y+0.022+i*0.0015,PATH)); };
const lampAt=(g,x,z,y=0)=>{ const q=Q(g,0,y,0); lantern(q,x,z); pool(q,x,0.05,z+0.2,1.9,'#ffb84e',0.45); };
function arcXZ(cx,cz,r,a0,a1,n){ return Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180; return [cx+Math.cos(a)*r,cz+Math.sin(a)*r];}); }
let poolT=null; export function pool(g,x,y,z,r,c='#ffc35a',k=0.5){ if(W)return; if(!poolT){const cv=document.createElement('canvas');cv.width=cv.height=128;const q=cv.getContext('2d'),gr=q.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.5,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=gr;q.fillRect(0,0,128,128);poolT=new THREE.CanvasTexture(cv);} const m=new THREE.Mesh(new THREE.PlaneGeometry(2*r,2*r),new THREE.MeshBasicMaterial({map:poolT,color:c,transparent:true,opacity:k,depthWrite:false,blending:THREE.AdditiveBlending})); m.rotation.x=-Math.PI/2; m.position.set(x,y+0.03,z); m.renderOrder=3; g.add(m); return m; }
export const bush=(g,x,z,s=1,k=0,y=0)=>{ const q=Q(g,x,y,z,0,0,s); put(q,blob(0,0.2,0.62,0.42,k+7,24,0.06),'#6aa56f',0,0,0,0.12); put(q,blob(0,0.16,0.42,0.3,k+17,20,0.07),'#86bd82',0.14,0,k%2?0.2:-0.2,0.08); if(k%3===0) for(const [a,b] of [[-0.25,0.35],[0.1,0.45],[0.32,0.22]]) put(q,circlePts(0.075,k+3,9),k%2?'#fff4e2':'#f3a9b8',0.24,b,a,0.03); };
const PATH='#f3cdb4', PEDGE='#fbe6cf', G1='#7fb583', G2='#8fc28d', G3='#a2cf98';
const LITW=()=>paper('#ffd98a',{extra:{emissive:'#ffb552',emissiveIntensity:0.6}});
/* the boardwalk, calm: planks, a low rope on the sea's side, a round look-out; the rest of the shore is stones and green */
const ropes=(g,pts,step=2.4)=>{ const P=walkPts(pts,step); P.forEach(([x,z],i)=>{ const p=Q(g,x,0.05,z); put(p,box(-0.08,0,0.08,0.46),'#b98a5c',0,0,0,0.16); put(p,box(-0.1,0.42,0.1,0.5),CREAM,-0.01,0,0,0.18);
  if(i+1<P.length){ const [e,f]=P[i+1], c=new THREE.QuadraticBezierCurve3(new THREE.Vector3(x,0.43,z),new THREE.Vector3((x+e)/2,0.16,(z+f)/2),new THREE.Vector3(e,0.43,f)), m=new THREE.Mesh(new THREE.TubeGeometry(c,10,0.028,6),paper(CREAM)); m.castShadow=true; g.add(m); } }); };
export function Edge2(g){ const PL=['#e0ab70','#d79c5f'], X0=-39.8,X1=-37.0;
  for(let z=4.4,i=0;z<25.2;z+=0.42,i++) flat(g,box(X0,z,X1+(z>24?0.6:0),z+0.38),0.05,PL[i%2],0.08);
  flat(g,blob(-38.6,4.0,2.0,1.9,5,40,0),0.055,'#eab97f',0.09); flat(g,ring(-38.6,4.0,1.25,1.4,0,TAU,40),0.062,'#fbe3c8',0.02);
  for(const z of [5.5,9,12.5,16,22.8]){ const m=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,1.5,8),paper('#8d6a48')); m.position.set(X0+0.15,-0.7,z); g.add(m); }
  ropes(g,[[X0+0.12,18.8],[X0+0.12,5.6]]); ropes(g,arcXZ(-38.6,4.0,1.85,165,335,6),1.7); ropes(g,[[X0+0.12,21.2],[X0+0.12,25.0]],1.9);
  lampAt(g,X0+0.3,17.4,0.03); lampAt(g,-39.9,2.7,0.03);
  bench(g,-37.45,12.2,-0.9,SKY); scope(g,-38.9,2.9,0.1);
  const S0=regenboogLand().SAND; let k=0,acc=0; for(let i=1;i<S0.length;i++){ const [x,z]=S0[i],[a,b]=S0[i-1],l=Math.hypot(x-a,z-b); if(l>4)continue; acc+=l; if(acc<0.75)continue; acc=0; k++; if(x<-35.6&&z>3&&z<26)continue; const south=z>28.4, dx=-6-x,dz=(south?35:14)-z,m=Math.hypot(dx,dz),u=x+dx/m*0.45,v=z+dz/m*0.45, c=k%12; if(c===2||c===3) rock(g,u,v,0.6+(k%3)*0.15,k); else if(c===4||c===5) bush(g,u,v,0.7,k); else if(south&&c>6&&c<11) reeds(g,u,v,z>41?0.62:0.95,k); } }

/** something that goes flat out of the picture as soon as she is north of it, as the wall does */
const folds=(q,z,x0=-99,x1=99)=>{ Object.defineProperty(q,'visible',{ configurable:true, get(){ const h=__p.info().girl; return !(h[1]-53.53<z-0.1&&h[0]-155.05>x0&&h[0]-155.05<x1); }, set(){} }); return q; };
/** a big tent, open to us: a striped cloth behind and beside, a roof with a scalloped rim, two poles in front */
export const bigTent=(g,x,z,r=4.4)=>{ const q=Q(g,x,0,z), A='#f6e3cd', B='#e9b7ae', N=12, H=4.1;
  for(let i=0;i<N;i++){ const a0=Math.PI*(1+0.0)+Math.PI*i/N, a1=a0+Math.PI/N, m=new THREE.Mesh(new THREE.CylinderGeometry(r,r+0.12,H,3,1,true,-a1+Math.PI/2,Math.PI/N),paper(i%2?A:B)); m.material.side=THREE.DoubleSide; m.position.y=H/2; m.receiveShadow=true; m.castShadow=true; q.add(m); }
  for(let i=0;i<24;i++){ const a0=i/24*TAU,m=new THREE.Mesh(new THREE.CylinderGeometry(0.1,r+0.35,2.5,2,1,true,a0,TAU/24),paper(i%2?'#fbeedd':'#d9737c')); m.material.side=THREE.DoubleSide; m.position.y=H+1.25; m.castShadow=true; q.add(m);
    const am=a0+TAU/48; if(Math.cos(am)>-0.35){ const h=(r+0.35)*Math.tan(TAU/48), v=Q(q,Math.sin(am)*(r+0.35),H+0.02,Math.cos(am)*(r+0.35),am); put(v,[[h,0.06],[-h,0.06],...arc(0,0.02,h*0.8,Math.PI,TAU,8)],i%2?'#fbeedd':'#d9737c',0,0,0,0.05); } }
  for(const e of [-1,1]) for(const [a,h] of [[0.5,H]]){ const p=Q(q,e*Math.cos(a-0.5)*(r+0.1),0,0.5); put(p,box(-0.1,0,0.1,h),CREAM,0,0,0,0.2); put(p,circlePts(0.2,4,14),GOLD,0.02,h+0.05,0,0.2,LITW()); }
  put(q,box(-0.04,0,0.04,0.9),CREAM,0,H+2.3); put(q,[[0,0.45],[0.8,0.65],[0,0.88]],GOLD,0,H+2.3,0.04,0.04); };
/** the boardwalk of Edge2, ten steps further west */
/* ================= the same places, but open, and each with planting of its own (R2) ================= */
const lump=(cx,cy,rx,ry,n,R,d=0.13)=>{ const p=[],m=n*7,t=R()*6; for(let i=0;i<m;i++){ const a=i/m*TAU, k=1-d+d*Math.abs(Math.sin((a+t)*n/2))*1.25; p.push([cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k]); } return p; };
const limb=(x0,y0,x1,y1,w0,w1,b=0)=>{ const L=[],Rr=[],n=8; for(let i=0;i<=n;i++){ const t=i/n, x=x0+(x1-x0)*t+Math.sin(t*Math.PI)*b, y=y0+(y1-y0)*t, w=w0+(w1-w0)*t; L.push([x-w,y]); Rr.push([x+w,y]); } return [...Rr,...L.reverse()]; };
/** a tuft of grass with flowers on stalks */
const tuft=(g,x,z,s,k,cols=['#f8cbd4','#fff4e2'])=>{ const q=Q(g,x,0,z,(k%3-1)*0.2,0,s),R=rng(k+300); const p=[[-0.5,0]]; for(let i=0;i<7;i++){ const u=-0.42+i*0.14; p.push([u+(R()-0.5)*0.12,0.3+R()*0.34]); p.push([u+0.07,0.12]); } p.push([0.5,0]); put(q,p.reverse(),'#9ccb7c',0,0,0,0.05);
  for(let i=0;i<4;i++){ const a=-0.36+i*0.24,h=0.45+R()*0.4; put(q,limb(a,0,a+(R()-0.5)*0.1,h,0.018,0.014),'#7fae6d',0.05,0,0,0.03); put(q,lump(a,h,0.13,0.13,5,R,0.3),cols[i%cols.length],0.09,0,0,0.04); put(q,circlePts(0.045,k+i,8),GOLD,0.14,h,a,0.02); } };
/** a blossom tree: a crooked stem that forks, and a few loose clouds of blossom with air between them */
const BLOS=[['#e58fa8','#f0aebf','#f9d3db'],['#efc3a4','#f6d9bd','#fdeedd'],['#c9a6e0','#dbc2ec','#efe2f6']];
const blossom=(g,x,z,h,k,c=0,rot=0)=>{ const q=Q(g,x,0,z,rot),R=rng(k+500),C=BLOS[c],s=h/4.6,b=(R()-0.5)*0.5, f=k%2?1:-1, W='#9a7355';
  put(q,limb(0,0,0.1*f*s,2.3*s,0.17*s,0.11*s,b*s),W,0,0,0,0.12); put(q,limb(0.08*f*s,1.7*s,1.15*f*s,3.0*s,0.09*s,0.05*s,0.12*f),W,0.03,0,0,0.1); put(q,limb(0.08*f*s,2.0*s,-0.95*f*s,3.1*s,0.09*s,0.05*s,-0.12*f),W,0.05,0,0,0.1); put(q,limb(0.1*f*s,2.2*s,0.0,3.7*s,0.08*s,0.05*s),W,0.01,0,0,0.1);
  const P=[[0,3.95,1.15,0.72,0,-0.12],[1.25*f,3.2,0.95,0.6,0,-0.04],[-1.1*f,3.25,1.0,0.62,1,0.12],[0.35*f,3.35,0.8,0.5,1,0.2],[-0.25*f,4.15,0.62,0.4,2,0.06],[1.35*f,3.35,0.5,0.32,2,0.12],[-1.2*f,3.4,0.5,0.32,2,0.28]];
  P.forEach(([a,y,rx,ry,t,d])=>put(q,lump(a*s,y*s,rx*s*(0.94+R()*0.12),ry*s*(0.94+R()*0.12),7+((R()*3)|0),R),C[t],d,0,0,0.08));
  for(let i=0;i<9;i++){ const a=R()*TAU,r=0.7+R()*1.5; flat(q,circlePts(0.07+R()*0.04,k+i,6).map(([u,v])=>[u+Math.cos(a)*r*s,v+Math.sin(a)*r*0.7*s+0.3]),0.03,C[1+i%2],0.01); } };
/** a slim poplar: one leaf-shaped crown with a lighter half */
const poplar=(g,x,z,h,k)=>{ const q=Q(g,x,0,z,(k%3-1)*0.15),w=h*0.15,R=rng(k+700); put(q,limb(0,0,0,h*0.3,0.11,0.08),'#9a7355',0,0,0,0.1); const sh=(m,o,y0,y1)=>{ const p=[]; for(let i=0;i<=16;i++){ const t=i/16; p.push([o+m*Math.sin(Math.pow(t,0.72)*Math.PI)*(1+0.07*(i%2)),y0+(y1-y0)*t]); } for(let i=15;i>0;i--){ const t=i/16; p.push([o-m*Math.sin(Math.pow(t,0.72)*Math.PI)*(1+0.07*(i%2)),y0+(y1-y0)*t]); } return p; }; put(q,sh(w,0,h*0.14,h),k%2?'#8fc49a':'#a9cf8c',0.05,0,0,0.1); put(q,sh(w*0.55,-w*0.2,h*0.2,h*0.86),k%2?'#abd6ae':'#c4dfa4',0.16,0,0,0.05); };
/** a clipped tree in a striped tub: ball on ball */
const potTree=(g,x,z,s,k)=>{ const q=Q(g,x,0,z,0,0,s),R=rng(k+800); put(q,[[-0.36,0],[0.36,0],[0.46,0.62],[-0.46,0.62]],CREAM,0,0,0,0.5); for(const e of [-0.26,0,0.26]) put(q,[[e-0.06,0.02],[e+0.06,0.02],[e*1.25+0.075,0.6],[e*1.25-0.075,0.6]],ROSE,0.27,0,0,0.03); put(q,box(-0.5,0.56,0.5,0.7),GOLD,0.02,0,0,0.56); put(q,box(-0.05,0.6,0.05,2.6),'#9a7355',0,0,0,0.1); [[1.25,0.56],[2.1,0.42],[2.75,0.28]].forEach(([y,r],i)=>{ put(q,lump(0,y,r,r,11,R,0.05),['#7fb98a','#93c998','#a9d8a6'][i],0.05,0,0,0.22); }); };
/** a weeping willow at the water: a stem and long strips of paper that hang down */
const willow=(g,x,z,s,k)=>{ const q=Q(g,x,0,z,0,0,s),R=rng(k+900),C=['#8fc08a','#a9d08f','#c0dea0']; put(q,limb(0,0,0.25,3.0,0.24,0.13,-0.2),'#9a7355',0,0,0,0.16); put(q,lump(0.1,3.6,1.7,0.85,9,R,0.1),C[0],-0.05,0,0,0.1);
  for(let i=0;i<15;i++){ const u=(i+0.5)/15*2-1, a=0.1+u*2.0, top=3.5+0.7*Math.sqrt(1-u*u), len=(2.0+R()*0.8)*(0.72+0.28*Math.abs(u)), w=0.15+R()*0.05, bend=u*0.42; const p=[]; for(let j=0;j<=6;j++){ const t=j/6; p.push([a+bend*Math.sin(t*1.5)+w*(1-t*0.72),top-len*t]); } p.push([a+bend+0.0,top-len-0.12]); for(let j=6;j>=0;j--){ const t=j/6; p.push([a+bend*Math.sin(t*1.5)-w*(1-t*0.72),top-len*t]); } put(q,p.reverse(),C[i%3],0.05+(i%3)*0.07,0,0,0.04); } put(q,lump(0.0,3.95,1.25,0.5,8,R,0.1),C[1],0.27,0,0,0.06); };
const lily=(g,x,z,r,k,fl)=>{ const p=[]; for(let i=0;i<=16;i++){ const a=0.35+i/16*(TAU-0.7)+k; p.push([x+Math.cos(a)*r,z+Math.sin(a)*r*0.85]); } p.push([x,z]); flat(g,p,0.07,k%2?'#93c998':'#7fb98a',0.03); if(fl){ const q=Q(g,x,0.08,z+0.02); for(const [a,h] of [[-0.5,0.22],[0.5,0.22],[0,0.3]]) put(q,[[0,0],[Math.sin(a)*h+0.07,h*0.6],[Math.sin(a)*h*1.2,h],[Math.sin(a)*h-0.07,h*0.6]],a?'#f8cbd4':'#fff4e2',a?0:0.04,0,0,0.03); } };
/** the clipped hedge of the ball bath: knee high, with animals cut out of it */
const TOPI={
  snail:[[-1.0,0],[1.15,0],[1.3,0.35],[1.5,0.95],[1.62,1.3],[1.52,1.32],[1.36,1.02],[1.28,1.34],[1.17,1.32],[1.14,0.98],[0.98,0.7],[0.86,0.52],[0.78,0.95],[0.5,1.35],[0.05,1.5],[-0.4,1.38],[-0.72,1.05],[-0.8,0.6],[-0.76,0.36],[-1.25,0.1]],
  elephant:[[-1.05,0],[-0.6,0],[-0.55,0.55],[-0.1,0.55],[-0.05,0],[0.42,0],[0.48,0.7],[0.72,0.95],[1.0,0.85],[1.12,0.5],[1.3,0.3],[1.62,0.42],[1.68,0.72],[1.5,0.74],[1.42,0.6],[1.36,0.9],[1.3,1.4],[1.1,1.75],[0.75,1.85],[0.42,1.7],[0.05,1.62],[-0.5,1.6],[-0.95,1.35],[-1.12,0.9]],
  giraffe:[[-0.75,0],[-0.45,0],[-0.38,0.95],[0.18,0.95],[0.24,0],[0.54,0],[0.58,1.2],[0.78,1.9],[0.95,2.75],[1.35,2.72],[1.5,2.9],[1.42,3.08],[1.1,3.22],[1.06,3.5],[0.96,3.5],[0.94,3.26],[0.76,3.2],[0.62,2.6],[0.4,1.95],[0.1,1.7],[-0.5,1.6],[-0.76,1.25]] };
const soft=p=>new THREE.CatmullRomCurve3(p.map(([a,b])=>new THREE.Vector3(a,b,0)),true,'catmullrom',0.32).getPoints(p.length*4).slice(0,-1).map(v=>[v.x,Math.max(0,v.y)]);
const topi=(g,kind,x,z,s,flip,c='#86bf90')=>{ const q=Q(g,x,0.55,z); let p=soft(TOPI[kind]).map(([a,b])=>[a*s*flip,b*s]); if(flip<0)p=p.reverse(); put(q,p,c,0,0,0,0.3); const L=(pts,col,zz=0.17)=>{ let r=pts.map(([a,b])=>[a*s*flip,b*s]); if(flip<0)r=r.reverse(); put(q,r,col,zz,0,0,0.03); };
  if(kind==='snail'){ L(el(0,0.82,0.52,0.5),'#a9d8a6'); L(el(0.04,0.8,0.3,0.28),'#86bf90',0.2); L(el(0.06,0.78,0.13,0.12),'#c0e2b4',0.23); }
  if(kind==='elephant') L(soft([[0.42,1.62],[0.35,1.1],[0.55,0.85],[0.85,1.05],[0.9,1.5],[0.7,1.72]]),'#a9d8a6');
  if(kind==='giraffe') for(const [a,b,r] of [[-0.42,1.3,0.13],[-0.05,1.35,0.15],[0.3,1.45,0.13],[0.52,1.95,0.11],[0.7,2.4,0.09]]) L(el(a,b,r,r*0.9,7),'#b0dcac'); };
const low=(g,pts,h,c='#86bf90')=>{ for(let i=0;i+1<pts.length;i++){ const [a,b]=pts[i],[e,f]=pts[i+1],l=Math.hypot(e-a,f-b),q=Q(g,(a+e)/2,0,(b+f)/2,Math.atan2(-(f-b),e-a)); const n=Math.max(1,Math.round(l/0.95)),w=l/n; for(let j=0;j<n;j++){ const o=-l/2+(j+0.5)*w; put(q,soft([[-w*0.56,0],[w*0.56,0],[w*0.58,h*0.6],[w*0.36,h*1.02],[-w*0.36,h*1.02],[-w*0.58,h*0.6]]),['#86bf90','#93c998'][j%2],0.03*(j%2),0,o,0.5); } } };
export function R2(g0){ const g=Q(g0,0,0,0), green=folds(Q(g0,0,0,0),0.4);
  ways(g,[[[[-14.4,17],[-18.5,16.6],[-24,16.9],[-30,16.3],[-36,16.6],[-43,17.6],[-49.2,20]],2.0],
    [[[-17.2,16.9],[-18.3,14.4],[-19.4,11.2]],1.6],[[[-29.8,16.4],[-30.8,12.8],[-31,9.6]],1.6],[[[-40.2,17.0],[-40.8,14.0],[-41.2,11.6],[-41.6,9.6]],1.6],[[[-25.0,16.9],[-25.4,19.2],[-27.0,21.6],[-28.4,22.6]],1.5],[[[-43.4,17.6],[-44.3,16.8]],1.6]],
    [[-19.4,11.6,1.4],[-31,9.2,1.7],[-41.6,9.7,1.7]]);
  // the swing ride: an orchard in blossom on both sides, the sea behind
  const O=[[-35.6,1.4,5.2,1,0],[-36.6,4.6,4.8,2,0],[-35.7,7.6,3.9,3,1],[-37.7,8.9,3.0,7,0],[-26.2,1.2,5.0,4,0],[-25.3,4.8,4.5,5,1],[-26.0,8.4,3.8,6,0]];
  for(const [x,z,h,k,c] of O) blossom(green,x,z,h,k,c,(k%3-1)*0.12);
  [[-36.4,2.6,1.1],[-34.6,2.4,0.9],[-35.6,5.6,1.1],[-37.0,6.4,1],[-36.4,8.6,1],[-34.9,8.9,0.8],[-27.2,2.0,1],[-25.0,2.6,1.1],[-26.2,6.0,1.1],[-24.6,6.8,1],[-26.9,9.3,0.8],[-25.2,9.6,1]].forEach(([x,z,s],i)=>tuft(green,x,z,s,i));
  // the big wheel: open water, lilies, reeds, one willow
  willow(green,-24.5,10.4,1.05,1);
  [[-21.9,4.6,0.5,1,1],[-21.3,5.5,0.36,2,0],[-22.3,5.7,0.4,3,0],[-16.0,8.3,0.45,4,1],[-16.7,8.9,0.34,5,0],[-22.2,8.2,0.42,6,1]].forEach(a=>lily(g,...a));
  [[-23.6,4.2],[-22.4,3.2],[-20.8,2.6],[-17.2,2.6]].forEach(([x,z],i)=>reeds(green,x,z,0.85,i));
  // the teacups: just the tent, a clipped tree on either side of the way in
  bigTent(green,-41.6,4.9,4.4); potTree(g,-44.4,9.7,0.95,1); potTree(g,-38.8,9.7,0.95,2);
  // the ball bath: a knee high hedge with animals clipped out of it
  const nook=folds(Q(g,0,0,0),19.0,-45,-19); low(nook,[[-36.0,22.6],[-35.6,20.6],[-34.2,19.4]],0.75); low(nook,[[-34.2,19.4],[-28.4,19.4]],0.75);
  topi(nook,'elephant',-33.6,19.4,0.72,-1); topi(nook,'giraffe',-31.3,19.4,0.62,1); topi(nook,'snail',-29.3,19.4,0.62,1);
  // along the way: poplars where one ride would show behind the other, flowers at their feet
  const md=folds(Q(g,0,0,0),12.6,-34,-22), m2=folds(Q(g,0,0,0),12.6,-41,-28);
  [[md,-27.6,13.3,4.4,1],[md,-26.6,12.8,5.2,2],[m2,-37.2,13.0,4.4,4],[m2,-36.0,12.4,5.4,5],[m2,-34.8,13.1,4.8,6]].forEach(a=>poplar(...a));
  [[-28.1,13.8],[-27.0,13.8],[-25.9,13.6],[-37.4,13.6],[-36.3,13.7],[-35.2,13.8]].forEach(([x,z],i)=>tuft(g,x,z,0.95,i+20,i%2?['#f0c04e','#fff4e2']:['#f0b2c2','#fff4e2']));
  lampAt(g,-22.6,15.3); }

