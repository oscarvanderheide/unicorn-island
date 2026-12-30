// Real mist, the one thing in the game that is not cut from paper: the soft cloud that sleeps over the castle island.
//   It is no thing in the scene. The picture's last pass (`post` in paper.js) knows how far away everything is, and works
//   out for every point how much cloud lies between there and the eye. So it is soft on every side, from the sea, the air
//   and the ground alike, closes round a tower without an edge, and costs one small sum instead of layers of paper.
//   A small map (64 x 64) says how high the cloud lies in each spot, one colour for each of its four parts, and a small
//   tile of noise gives it its billows. All of it is about 70 KB.
//   mistMap     makes that map from a function
//   MIST_GLSL   the sum itself, for the last pass
//   makeMist    its numbers, set anew for every picture
import { THREE, rng } from './kit.js';

const // (what the map covers, in the set's own measure: x, z of its corner, and how wide it is)
  X0 = -36,
  Z0 = -44,
  WIDE = 70,
  // (the cloud's foot, well under the sea's face, so that its frayed skin never lies on open water, and the highest the map can say)
  FOOT = -4,
  HIGH = 16;

/** topAt(x, z) -> how high the cloud's top lies there for each of the four parts, over its foot: [a, b, c, d] */
export const MIST_BOX = [X0, Z0, WIDE, HIGH];
/** (`box`: another piece of land than the castle island's, [x, z, how wide, the highest it can say]; the cloud then gives the same as its `box`) */
/** (`N`: how many points a side: more of them for a cloud with something small in it, a hole to stand in) */
export function mistMap(topAt, box = MIST_BOX, N = 64) {
  const px = new Uint8Array(N * N * 4),
    [x0, z0, wide, high] = box;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const v = topAt(x0 + ((i + 0.5) / N) * wide, z0 + ((j + 0.5) / N) * wide);
      for (let c = 0; c < 4; c++) px[(j * N + i) * 4 + c] = Math.max(0, Math.min(255, Math.round((v[c] / high) * 255)));
    }
  const t = new THREE.DataTexture(px, N, N, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
export const MIST_FOOT = FOOT;

/** a tile of soft noise that fits onto itself on every side */
function noiseTile() {
  const n = 128,
    sum = new Float32Array(n * n);
  let amp = 1;
  for (const cells of [4, 8, 16, 32]) {
    const R = rng(70 + cells),
      g = Array.from({ length: cells * cells }, () => R()),
      at = (x, y) => g[(y % cells) * cells + (x % cells)],
      s = t => t * t * (3 - 2 * t);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const u = (x / n) * cells,
          v = (y / n) * cells,
          i = Math.floor(u),
          j = Math.floor(v),
          a = s(u - i),
          b = s(v - j);
        sum[y * n + x] +=
          amp *
          ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b);
      }
    amp *= 0.5;
  }
  let lo = 1e9,
    hi = -1e9;
  for (const v of sum) {
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
  }
  const t = new THREE.DataTexture(
    Uint8Array.from(sum, v => Math.round(((v - lo) / (hi - lo)) * 255)),
    n,
    n,
    THREE.RedFormat
  );
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  // (smaller copies too: far off, where the steps are long, its fine grain would only flicker)
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/* `mistOver(uv, z, j)`: the cloud before a point of the picture that lies `z` deep (j: a grain, 0 .. 1, that hides the steps).
   Gives its colour and how much of the picture it covers. It walks along the line of sight in at most 26 steps, long ones
   through clear air and short ones in the cloud, and only through the box the cloud can be in */
export const MIST_GLSL = `
    uniform float mOn, mTime; uniform sampler2D mMap, mNoise; uniform vec4 mK; uniform vec3 mCam, mF, mR, mU, mSun, mLit, mLow, mHaze, mHer; uniform vec2 mFar; uniform float mClear; uniform vec4 mBox; uniform vec3 mWin; uniform float mSure;
    float mPuff, mSkin;
    float mTop(vec3 p){
      float a=textureLod(mNoise,p.xz*.026+vec2(mTime*.0042,p.y*.045),mSkin+.7).r;
      float b=textureLod(mNoise,p.zx*.071+vec2(p.y*.1,mTime*.0075),mSkin+2.2).r;
      // (its edge goes in and out with its billows: nowhere a straight wall)
      vec2 q=p.xz+vec2(a-.5,b-.5)*3.4;
      float h=dot(textureLod(mMap,(q-mBox.xy)/mBox.z,0.),mK)*mBox.w;
      mPuff=a*.62+b*.38; float e=mPuff-.5;
      // (its hollows are shallower than its billows are high, or what it hides would look out of them)
      return ${FOOT}.+h+(e*.72+.28*sqrt(e*e+.01))*min(h,5.)*1.05;
    }
    vec4 mistOver(vec2 uv, float z, float j){
      vec3 rd=mF+mR*(uv.x*2.-1.)+mU*(uv.y*2.-1.)+vec3(1e-5);
      vec3 a=(vec3(mBox.x,-1.,mBox.y)-mCam)/rd, b=(vec3(mBox.x+mBox.z,mBox.w-5.,mBox.y+mBox.z)-mCam)/rd, lo=min(a,b), hi=max(a,b);
      float t=max(max(lo.x,lo.y),max(lo.z,.3)), end=min(min(hi.x,hi.y),min(hi.z,z));
      if(t>=end) return vec4(0.);
      // (clear: whatever stands within so many steps of her is seen, and all the rest is not: the walk through the white, set-proef.js)
      float cl=1.;
      if(mClear>0.){ vec3 q=(mCam+rd*z-mHer)*vec3(1.,.62,1.12); cl=smoothstep(mClear*.66,mClear*1.08,length(q)+(textureLod(mNoise,(mCam+rd*z).xy*.09+(mCam+rd*z).zz*.05+mTime*.01,1.).r-.5)*2.6); if(cl<.004) return vec4(0.); }
      float len=length(rd), T=1., at=0., all=0.;
      // (far off it takes longer steps: along its top a line of sight goes a long way)
      float skin=.65+t*.016; mSkin=log2(skin);
      vec3 her=mHer-mCam; float herD=max(dot(her,her),.01);
      for(int i=0;i<26;i++){
        if(t>=end||T<.02) break;
        vec3 p=mCam+rd*t; float g=p.y-mTop(p);
        float st=g>1.7 ? max((g-1.2)*.8,skin) : skin+float(i)*.03;
        if(i==0) st*=.5+.5*j;
        st=min(st/len,end-t);
        if(g<1.7){
          // (thin and frayed at its skin, thick inside)
          float w=textureLod(mNoise,p.xz*.12+vec2(p.y*.13-mTime*.009,p.y*.09),mSkin+3.).r;
          float d=smoothstep(1.7,-1.9*max(1.,skin),g+(w-.5)*2.4)*1.1;
          // (never between her and the eye: it parts before her, and closes again behind her)
          float s=dot(p-mCam,her)/herD, r=length((p-mCam-her*s)*mWin)/max(s,.05);
          d*=max(smoothstep(1.3,3.,r),smoothstep(1.02,1.12,s));
          float q=(1.-exp(-d*st*len))*T;
          at+=(t+st*.5)*q; all+=q; T-=q;
        }
        t+=st;
      }
      // (mSure, for a cloud seen from high up: a line that skims along its top may have used up its steps before it is there, and what lies under
      // the cloud's face is hidden all the same)
      if(mSure>.5&&T>.02&&t<end){ vec3 q=mCam+rd*end; float c=smoothstep(1.,-1.4,q.y-mTop(q))*T; at+=end*c; all+=c; T-=c; }
      if(all<.004) return vec4(0.);
      at/=all; vec3 p=mCam+rd*at;
      // its light: the side of each billow that is turned to the sun, and lilac in its folds
      vec3 n=normalize(vec3(mTop(p-vec3(1.3,0.,0.))-mTop(p+vec3(1.3,0.,0.)),2.6,mTop(p-vec3(0.,0.,1.3))-mTop(p+vec3(0.,0.,1.3))));
      mTop(p);
      float l=(.55*smoothstep(-.1,.95,dot(n,mSun))+.45*smoothstep(.3,.68,mPuff))*(.55+.45*smoothstep(-1.,5.,p.y));
      vec3 c=mix(mLow,mLit,l);
      // (far off it fades into the haze as the islands do)
      c=mix(c,mHaze,smoothstep(mFar.x,mFar.y,at));
      return vec4(c,smoothstep(0.,.97,all)*cl);
    }`;

/** the numbers of the sum: `uniforms` go into the last pass, `aim` sets them for the picture that is drawn now */
export function makeMist() {
  const u = {
      mOn: { value: 0 },
      mTime: { value: 0 },
      mMap: { value: null },
      mNoise: { value: noiseTile() },
      mK: { value: new THREE.Vector4() },
      mCam: { value: new THREE.Vector3() },
      mF: { value: new THREE.Vector3() },
      mR: { value: new THREE.Vector3() },
      mU: { value: new THREE.Vector3() },
      mSun: { value: new THREE.Vector3() },
      mLit: { value: new THREE.Color() },
      mLow: { value: new THREE.Color() },
      mHaze: { value: new THREE.Color() },
      mHer: { value: new THREE.Vector3() },
      mFar: { value: new THREE.Vector2(1, 2) },
      mClear: { value: 0 },
      // (how wide it parts before her, across and up: 1 is as wide as always, less is wider)
      mWin: { value: new THREE.Vector3(1, 1, 1) },
      mSure: { value: 0 },
      mBox: { value: new THREE.Vector4(...MIST_BOX) }
    },
    white = new THREE.Color('#ffffff'),
    night = new THREE.Color('#7d7fb4'),
    lilac = new THREE.Color('#b4abdf');
  return {
    uniforms: u,
    /** m: the cloud as its island gives it ({ map, k: [4], at: [x, z], time }), or null for none at all */
    aim(m, { eye, her, fog, sun, key, hemi, eve }) {
      u.mOn.value = m && Math.max(...m.k) > 0.004 ? 1 : 0;
      if (!u.mOn.value) return;
      const [ox, oz] = m.at,
        e = eye.matrixWorld.elements,
        p = eye.projectionMatrix.elements;
      u.mMap.value = m.map;
      u.mTime.value = m.time;
      u.mK.value.set(...m.k);
      u.mCam.value.set(e[12] - ox, e[13], e[14] - oz);
      u.mF.value.set(-e[8], -e[9], -e[10]);
      u.mR.value.set(e[0], e[1], e[2]).multiplyScalar(1 / p[0]);
      u.mU.value.set(e[4], e[5], e[6]).multiplyScalar(1 / p[5]);
      u.mHer.value.set(her[0] - ox, her[1], her[2] - oz);
      u.mClear.value = m.clear || 0;
      u.mWin.value.set(...(m.win || [1, 1, 1]));
      u.mSure.value = m.sure ? 1 : 0;
      u.mBox.value.set(...(m.box || MIST_BOX));
      u.mSun.value.copy(sun).normalize();
      // (lit by the same sun and sky as the paper round it, so evening, rain and a storm reach it too)
      u.mLit.value
        .copy(white)
        .lerp(key.color, 0.3)
        .multiplyScalar(0.16 + key.intensity * 0.46);
      u.mLow.value
        .copy(lilac)
        .lerp(hemi.color, 0.35)
        .multiplyScalar(hemi.intensity * 0.34 + key.intensity * 0.06);
      // (in the evening a dim, bluish bank, never a white wall behind the lights of the fair)
      u.mLit.value.lerp(night, eve * 0.86);
      u.mLow.value.lerp(night, eve * 0.8).multiplyScalar(1 - eve * 0.35);
      u.mHaze.value.copy(fog.color);
      u.mFar.value.set(fog.near, fog.far);
    }
  };
}
