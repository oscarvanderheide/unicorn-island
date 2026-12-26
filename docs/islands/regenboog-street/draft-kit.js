import { THREE, paper, whiteEdge, card, slab, blob, circlePts, rng } from './kit.js';
const TAU=Math.PI*2, ROSE='#e8798f',CREAM='#fff4e2',GOLD='#f0c04e',MINT='#7fcabb',SKY='#86bfe2',LILAC='#b79be3',ORANGE='#ee9a5c',LEAF='#9ccb7c',PLUM='#4a3550',WOOD='#b98a5c';
const box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const glowM=(c,e,k=1)=>paper(c,{extra:{emissive:e||c,emissiveIntensity:k}});
const T=new THREE.TextureLoader();
export const tex={};
export async function load(){ for(let i=0;i<15;i++){const n='g'+String(i).padStart(2,'0'); if(!tex[n]){const t=await T.loadAsync('./_spr/'+n+'.png'); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; tex[n]=t;}} }
export let W=false; // white, frozen
export const setWhite=v=>{W=v};
const col=c=>W?'#f1f3f8':c;
const P=c=>paper(col(c));
export const put=(g,pts,c,z=0,y=0,x=0,t=0.06,mat=null)=>{const m=card(pts,t,mat&&!W?mat:P(c),W?paper('#cfd4de'):whiteEdge); m.position.set(x,y,z); g.add(m); return m;};
export const flat=(g,pts,y,c,d=0.02,mat=null)=>{const m=slab(pts,y,d,mat||P(c),W?paper('#cfd4de'):whiteEdge); g.add(m); return m;};
/** a guest cut out of the drawing sheet; h high, face 1 right -1 left */
export function guest(g,n,h,x,y,z,face=1,rot=0,lean=0){ const t=tex[n],w=h*t.image.width/t.image.height;
  const geo=new THREE.PlaneGeometry(w,h); geo.translate(0,h/2,0);
  const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:t,alphaTest:0.5,side:THREE.DoubleSide,roughness:0.9,...(W?{color:'#fff'}:{})}));
  if(W){ m.material.map=whiteOf(t);} m.castShadow=true; m.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t,alphaTest:0.5});
  m.position.set(x,y,z); m.scale.x=face; m.rotation.set(0,rot,lean,'YXZ'); g.add(m);
  if(W){ const s=new THREE.Group(); put(s,[[-0.09,0],[0.09,0],[0.06,h*0.6],[-0.06,h*0.6]],WOOD,0.12).material=[paper('#cbb38f'),paper('#cbb38f')]; s.position.set(x,y,z); s.rotation.y=rot; g.add(s);} return m; }
const wt=new Map(); function whiteOf(t){ if(wt.has(t))return wt.get(t); const c=document.createElement('canvas'); c.width=t.image.width;c.height=t.image.height; const q=c.getContext('2d'); q.drawImage(t.image,0,0); q.globalCompositeOperation='source-in'; q.fillStyle='#eef0f6'; q.fillRect(0,0,c.width,c.height); const n=new THREE.CanvasTexture(c); n.colorSpace=THREE.SRGBColorSpace; wt.set(t,n); return n;}
const dotTex=(a,b)=>{const c=document.createElement('canvas'); c.width=c.height=128; const q=c.getContext('2d'); q.fillStyle=a; q.fillRect(0,0,128,128); q.fillStyle=b; for(const [x,y] of [[32,34],[96,98]]){q.beginPath();q.arc(x,y,17,0,7);q.fill();} const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; return t;};
const lathe=(pts,m,n=28)=>{const g=new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n),m); g.castShadow=g.receiveShadow=true; return g;};
export function cup(g,x,y,z,c,rot=0,s=1){ const q=new THREE.Group(), t=dotTex(col(c),W?'#dfe3ec':CREAM); t.repeat.set(5,1.4);
  const m=new THREE.MeshStandardMaterial({map:t,roughness:0.9,side:THREE.DoubleSide});
  q.add(lathe([[0.34,0],[0.42,0.06],[0.72,0.4],[0.84,0.86],[0.86,0.95]],m)); q.add(lathe([[0.86,0.9],[0.93,0.93],[0.93,1.0],[0.86,1.0]],P(CREAM))); q.add(lathe([[0,0.0],[0.6,0.0],[1.05,0.08],[1.08,0.02],[0,-0.03]],P(CREAM)));
  const h=new THREE.Mesh(new THREE.TorusGeometry(0.27,0.075,8,18),P(c)); h.position.set(1.0,0.52,0); h.castShadow=true; q.add(h);
  q.position.set(x,y,z); q.rotation.y=rot; q.scale.setScalar(s); g.add(q); return q; }
export function pot(g,x,y,z,s=1){ const q=new THREE.Group(), t=dotTex(col('#a98be0'),W?'#dfe3ec':'#f7d98a'); t.repeat.set(6,2);
  q.add(lathe([[0.5,0],[1.0,0.25],[1.22,0.8],[1.0,1.4],[0.6,1.62]],new THREE.MeshStandardMaterial({map:t,roughness:0.9}))); q.add(lathe([[0.72,1.55],[0.66,1.72],[0.3,1.95],[0,2.0]],P(GOLD))); q.add(lathe([[0,1.95],[0.18,2.06],[0.18,2.2],[0,2.32]],P(ROSE)));
  const sp=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.26,1.3,12),P('#a98be0')); sp.position.set(1.42,1.05,0); sp.rotation.z=-0.85; sp.castShadow=true; q.add(sp);
  const h=new THREE.Mesh(new THREE.TorusGeometry(0.5,0.1,8,20),P('#a98be0')); h.position.set(-1.2,0.85,0); q.add(h); q.position.set(x,y,z); q.scale.setScalar(s); g.add(q); return q; }
export function bubbles(g,x,y,z,n=7,seed=3){ const R=rng(seed); if(W)return; for(let i=0;i<n;i++){ const r=0.1+R()*0.2, m=new THREE.Mesh(new THREE.CircleGeometry(r,24),new THREE.MeshBasicMaterial({color:'#d9f1ff',transparent:true,opacity:0.55,depthWrite:false})); m.position.set(x+(R()-0.3)*1.6,y+i*0.42+R()*0.2,z+R()*0.4); g.add(m); const k=new THREE.Mesh(new THREE.CircleGeometry(r*0.25,12),new THREE.MeshBasicMaterial({color:'#fff'})); k.position.copy(m.position).add(new THREE.Vector3(-r*0.35,r*0.35,0.01)); g.add(k);} }
export function teacups(g,x,y,z,s=1){ const q=new THREE.Group(); q.position.set(x,y,z); q.scale.setScalar(s); g.add(q);
  q.add(lathe([[0,0.0],[3.1,0.0],[3.5,0.22],[3.55,0.3],[3.4,0.3],[0,0.22]],P(CREAM),48)); q.add(lathe([[2.6,0.27],[2.95,0.275],[2.95,0.29],[2.6,0.285]],P(MINT),48));
  pot(q,0,0.25,-0.1,0.95); const C=[[ROSE,-1.75,1.35],[MINT,1.35,1.75],[SKY,-2.15,-0.95],[GOLD,2.2,-0.75]]; C.forEach(([c,a,b],i)=>cup(q,a,0.3,b,c,-0.5+i*1.1,0.92)); bubbles(q,1.9,2.2,0.2,7); return q; }
/** a glowing window / shop opening */
const LIT=()=>glowM('#ffe3a6','#ffb552',0.6);
const win=(g,x,y,z,w,h,peek)=>{ put(g,box(-w/2-0.07,-0.07,w/2+0.07,h+0.07),CREAM,z,y,x,0.05); put(g,box(-w/2,0,w/2,h),'#ffd98a',z+0.03,y,x,0.04,LIT()); put(g,box(-0.025,0,0.025,h),CREAM,z+0.055,y,x,0.03); if(peek&&!W){} };
/** a tall house: ground floor shop, then floors, each floor a little wider than the last (leaning over) */
export function house(g,o){ const {x,y=0,z,rot=0,w=2.6,floors=2,wall,roof,trim,shape='gable',shop=true,sign,deep=1.4,fh=1.35,keeper}=o; const q=new THREE.Group(); q.position.set(x,y,z); q.rotation.y=rot; g.add(q);
  const G=1.95; let h=G, ww=w; const body=(w0,y0,h0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w0-0.04,h0,deep),P(wall)); b.position.set(0,y0+h0/2,-deep/2-0.05); b.castShadow=b.receiveShadow=true; q.add(b); put(q,box(-w0/2,0,w0/2,h0),wall,0,y0,0,0.1);};
  body(w,0,G);
  if(shop){ const cw=w*0.72; put(q,box(-cw/2,0.72,cw/2,1.62),'#ffd98a',0.07,0,0,0.05,W?null:glowM('#e0a565','#c97a35',0.45)); 
    // wares on a shelf
    if(!W){ const R=rng(Math.round(Math.abs(x*31+z*17))+5); for(let i=0;i<5;i++) put(q,circlePts(0.09+R()*0.05,3+i,12),[ROSE,SKY,GOLD,MINT,LILAC][i],0.11,1.36,-cw/2+cw*(i+0.5)/5,0.03); }
    if(keeper&&!W) keeper(q);
    put(q,box(-cw/2-0.12,0.55,cw/2+0.12,0.76),CREAM,0.34,0,0,0.3); put(q,box(-cw/2-0.02,0,cw/2+0.02,0.56),trim,0.22,0,0,0.2);
    const n=7,S=(cw+0.34)/n; for(let i=0;i<n;i++){ const m=put(q,[[-S/2,0],[-S*0.3,-0.1],[S*0.3,-0.1],[S/2,0],[S/2,0.62],[-S/2,0.62]],i%2?CREAM:roof,0.42,1.55,-(cw+0.34)/2+S*(i+0.5),0.05); m.rotation.x=-0.55; } }
  else { put(q,[[-0.42,0],[0.42,0],[0.42,1.15],[0,1.55],[-0.42,1.15]],PLUM,0.08); put(q,box(-0.34,0,0.34,1.12),trim,0.12); win(q,w*0.33,0.65,0.08,0.42,0.6); }
  for(let f=1;f<floors;f++){ ww+=0.16; put(q,box(-ww/2-0.06,0,ww/2+0.06,0.13),CREAM,0.05,h,0,0.16); body(ww,h+0.1,fh); const n=ww>2.7?3:2; for(let i=0;i<n;i++) win(q,-ww/2+ww*(i+0.5)/n,h+0.42,0.07,0.46,0.66); put(q,box(-ww/2+0.2,0,ww/2-0.2,0.16),f%2?LEAF:trim,0.2,h+0.22,0,0.12); h+=fh+0.1; }
  const e=ww/2+0.2; let top;
  if(shape==='gable'){ top=h+ww*0.62; put(q,[[-e,0],[e,0],[0,ww*0.62]],roof,0.12,h,0,0.12); win(q,0,h+0.32,0.2,0.4,0.42); }
  else if(shape==='step'){ const s=ww/6; top=h+1.5; put(q,[[-ww/2,0],[ww/2,0],[ww/2,0.4],[ww/2-s,0.4],[ww/2-s,0.85],[ww/2-2*s,0.85],[ww/2-2*s,1.35],[-ww/2+2*s,1.35],[-ww/2+2*s,0.85],[-ww/2+s,0.85],[-ww/2+s,0.4],[-ww/2,0.4]],roof,0.08,h,0,0.12); win(q,0,h+0.3,0.16,0.42,0.5); }
  else if(shape==='tent'){ top=h+2.1; const n=8,s=2*e/n; for(let i=0;i<n;i++) put(q,[[-e+i*s,0],[-e+(i+1)*s,0],[(-e+(i+1)*s)*0.04,2.1],[(-e+i*s)*0.04,2.1]],i%2?CREAM:roof,0.12,h,0,0.1); for(let i=0;i<n;i++) put(q,circlePts(s/2,3+i,14),i%2?roof:GOLD,0.18,h,-e+s*(i+0.5),0.05); }
  else { top=h+1.35; put(q,[[-e,0],[e,0],[e*0.7,1.1],[-e*0.7,1.1]],roof,0.12,h,0,0.12); const n=Math.round(2*e/0.34); for(let i=0;i<n;i++) put(q,circlePts(0.19,i+3,12),CREAM,0.2,h,-e+2*e*(i+0.5)/n,0.05); put(q,circlePts(0.4,9,22),trim,0.22,h+0.58,0,0.05); put(q,circlePts(0.32,9,22),GOLD,0.27,h+0.58,0,0.04); }
  // a flag
  put(q,box(-0.025,0,0.025,0.8),WOOD,0,top-0.05,0,0.04); put(q,[[0,0.4],[0.55,0.58],[0,0.78]],trim,0,top-0.05,0.02,0.03); return q; }
/** the landmark: gumball machine as a tower */
export function tower(g,x,y,z,s=1){ const q=new THREE.Group(); q.position.set(x,y,z); q.scale.setScalar(s); g.add(q); const B=[ROSE,SKY,GOLD,MINT,LILAC,ORANGE];
  put(q,[[-1.7,0],[1.7,0],[1.15,3.4],[-1.15,3.4]],'#d9546a',0,0,0,0.3); put(q,[[-0.62,0],[0.62,0],[0.62,0.9],[0,1.35],[-0.62,0.9]],PLUM,0.2); put(q,[[-0.5,0],[0.5,0],[0.5,0.85],[0,1.2],[-0.5,0.85]],'#ffd98a',0.24,0,0,0.04,LIT());
  put(q,circlePts(0.52,31,24),GOLD,0.22,2.2); put(q,box(-0.44,-0.09,0.44,0.09),CREAM,0.28,2.2); put(q,box(-1.55,0,1.55,0.36),GOLD,0.22,3.3,0,0.2);
  put(q,circlePts(2.15,9,48),'#fff0c4',0.05,5.5,0,0.1,glowM('#fff0c4','#ffd778',0.55)); if(!W) for(let i=0;i<70;i++){ const r=Math.sqrt((i+0.5)/70)*1.86,a=i*2.4,yy=Math.sin(a)*r; if(yy>1.0)continue; put(q,circlePts(0.25,20+i%5,14),B[i%6],0.14+(i%3)*0.03,5.5+yy,Math.cos(a)*r,0.04);} 
  put(q,[[-1.1,0],[1.1,0],[0.7,0.6],[-0.7,0.6]],GOLD,0.16,7.45); put(q,circlePts(0.35,4,20),ROSE,0.18,8.3); return q; }
/** lamps on a string between two points in the air */
export function lamps(g,a,b,n=10,sag=0.8,flags=false){ const q=new THREE.Group(); g.add(q); const E=[['#ffe49a','#ffc040'],['#ffc2cf','#ff7f9c'],['#c9ecff','#62bdf0'],['#d9f5c0','#95d662']]; const at=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.sin(u*Math.PI)*sag,a[2]+(b[2]-a[2])*u]; const pts=[]; for(let i=0;i<=30;i++) pts.push(new THREE.Vector3(...at(i/30))); const tube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,0.022,5),P(PLUM)); q.add(tube);
  const yaw=Math.atan2(-(b[2]-a[2]),b[0]-a[0]); for(let i=0;i<n;i++){ const p=at((i+0.5)/n); const m=flags?put(q,[[-0.17,0],[0.17,0],[0,-0.42]],[ROSE,GOLD,MINT,SKY,LILAC][i%5],p[2],p[1],p[0],0.03):put(q,circlePts(0.15,3+i,14),E[i%4][0],p[2],p[1]-0.16,p[0],0.06,glowM(E[i%4][0],E[i%4][1],0.95)); if(flags) m.rotation.y=yaw; } return q; }
/** a pool of warm light on the ground */
let poolT=null; export function pool(g,x,y,z,r,c='#ffc35a',k=0.5){ if(W)return; if(!poolT){const cv=document.createElement('canvas');cv.width=cv.height=128;const q=cv.getContext('2d'),gr=q.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.5,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=gr;q.fillRect(0,0,128,128);poolT=new THREE.CanvasTexture(cv);} const m=new THREE.Mesh(new THREE.PlaneGeometry(2*r,2*r),new THREE.MeshBasicMaterial({map:poolT,color:c,transparent:true,opacity:k,depthWrite:false,blending:THREE.AdditiveBlending})); m.rotation.x=-Math.PI/2; m.position.set(x,y+0.03,z); m.renderOrder=3; g.add(m); return m; }
export const ring=(cx,cz,r0,r1,a0,a1,n=40)=>{const o=[]; for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([cx+Math.cos(a)*r1,cz+Math.sin(a)*r1]);} for(let i=n;i>=0;i--){const a=a0+(a1-a0)*i/n;o.push([cx+Math.cos(a)*r0,cz+Math.sin(a)*r0]);} return o;};
/** round cobbles, sparse */
export function cobble(g,cx,cz,r,y,c,seed=4,n=90,sq=1){ const R=rng(seed); for(let i=0;i<n;i++){ const a=R()*TAU,q=Math.sqrt(R())*r; flat(g,blob(cx+Math.cos(a)*q,cz+Math.sin(a)*q*sq,0.16+R()*0.16,0.12+R()*0.1,i+3,10,0.08),y,c,0.012);} }
/** popcorn cart with a striped roof */
export function popcorn(g,x,y,z,rot=0){ const q=new THREE.Group(); q.position.set(x,y,z); q.rotation.y=rot; g.add(q); put(q,box(-0.8,0.35,0.8,1.0),ROSE,0,0,0,0.6); for(let i=0;i<4;i++) put(q,box(-0.7+i*0.4,0.36,-0.52+i*0.4,0.99),CREAM,0.32,0,0,0.03); put(q,box(-0.72,1.0,0.72,1.85),'#fff0c4',0,0,0,0.4,glowM('#fff0c4','#ffcf66',0.7)); if(!W){const R=rng(8); for(let i=0;i<34;i++) put(q,circlePts(0.09+R()*0.05,i+2,9),i%3?'#fffaf0':'#ffe9a8',0.23+R()*0.05,1.05+R()*R()*0.55,-0.62+R()*1.24,0.04); for(let i=0;i<9;i++) put(q,circlePts(0.07,i+2,9),'#fffaf0',0.1,2.3+R()*1.1,-0.8+R()*1.6,0.04);} 
  put(q,box(-0.8,1.82,0.8,1.95),GOLD,0,0,0,0.6); for(let i=0;i<6;i++) put(q,[[-0.95+i*0.317,0],[-0.95+(i+1)*0.317,0],[(-0.95+(i+1)*0.317)*0.2,0.6],[(-0.95+i*0.317)*0.2,0.6]],i%2?CREAM:ROSE,0.1,1.95,0,0.08); for(const s of [-0.5,0.5]) put(q,circlePts(0.34,7,20),PLUM,0.36,0.34,s,0.06); for(const s of [-0.5,0.5]) put(q,circlePts(0.12,7,12),GOLD,0.41,0.34,s,0.04); return q; }
