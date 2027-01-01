// Bubbles in the colours of her drink (docs/islands/strand-drinks-plan.md): out of Captain Ko's cannon, and behind the turtle. They fly out, slow
// down, and float off on the wind, until they burst: by themselves, under a finger, or against one of the girls or the unicorn.
import { THREE } from './kit.js';

const MAX = 48,
  KEEP = 12;
const picture = colour => {
  const c = document.createElement('canvas'),
    n = 96,
    m = n / 2,
    g = c.getContext('2d');
  c.width = c.height = n;
  const ring = (r, w, style, a0 = 0, a1 = Math.PI * 2) => {
    g.strokeStyle = style;
    g.lineWidth = w;
    g.beginPath();
    g.arc(m, m, r, a0, a1);
    g.stroke();
  };
  g.lineCap = 'round';
  g.globalAlpha = 0.45;
  g.fillStyle = colour;
  g.beginPath();
  g.arc(m, m, m - 5, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 0.95;
  ring(m - 5, 5, '#fcf8f1');
  ring(m - 10, 5, colour);
  ring(m - 20, 6, '#fffdf8', 3.6, 4.5);
  g.fillStyle = '#fffdf8';
  g.beginPath();
  g.arc(m - 17, m - 24, 3.6, 0, Math.PI * 2);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export function drinkBubbles(S) {
  const all = [],
    papers = new Map(); // colour: its material
  let pops = 0;
  const paperOf = colour => {
    let m = papers.get(colour);
    if (!m) {
      // (its rim writes depth, so that the soft focus keeps it as sharp as what it floats beside)
      papers.set(colour, (m = new THREE.SpriteMaterial({ map: picture(colour), transparent: true, alphaTest: 0.3 })));
      for (const [k, old] of papers) {
        if (papers.size <= KEEP) break;
        if (all.some(b => b.live && b.s.material === old) || old === m) continue;
        papers.delete(k);
        old.map.dispose();
        old.dispose();
      }
    }
    return m;
  };
  const pop = (b, loud) => {
    if (!b.live) return;
    b.live = b.s.visible = false;
    pops++;
    if (loud) {
      S.sfx.bubblePop();
      S.confetti(b.x, b.y, b.z, [b.colour, '#fffdf8'], b.r > 0.35 ? 14 : 4, undefined, 0.7);
    }
    b.gone?.();
  };
  /** one more: o = { colour, r, v: [x, y, z] how it flies off, life, gone: once it has burst, held: it stays where it is put } */
  const blow = (x, y, z, o) => {
    let b = all.find(q => !q.live);
    if (!b) {
      if (all.length >= MAX) return null;
      const s = new THREE.Sprite(paperOf(o.colour)),
        made = (b = { s }),
        mid = new THREE.Vector3();
      s.userData.live = true;
      s.renderOrder = 3;
      S.world(s);
      all.push(made);
      // (as wide as a finger, however small it is)
      s.raycast = (rc, hits) => {
        if (!made.live || made.held) return;
        s.getWorldPosition(mid);
        const far = rc.ray.origin.distanceTo(mid),
          point = (2 * far) / (rc.camera.projectionMatrix.elements[5] * innerHeight);
        if (rc.ray.distanceToPoint(mid) <= Math.max(made.r, 20 * point)) hits.push({ distance: far, point: mid.clone(), object: s });
      };
      S.tapAdrift(s, () => pop(made, true));
    }
    Object.assign(b, { live: true, x, y, z, v: [0, 0, 0], r: 0.15, life: 6, age: 0, held: false, gone: null, ph: Math.random() * 6.3, drift: 0.12 + Math.random() * 0.2, ...o });
    b.s.material = paperOf(o.colour);
    b.s.visible = true;
    show(b);
    return b;
  };
  const show = b => {
    const w = 1 + 0.05 * Math.sin(b.age * 6 + b.ph);
    b.s.position.set(b.x, b.y, b.z);
    b.s.scale.set(2 * b.r * w, (2 * b.r) / w, 1);
  };
  return {
    blow,
    pop,
    state: () => ({ now: all.filter(b => b.live).length, pops }),
    step(dt) {
      for (const b of all) {
        if (!b.live) continue;
        b.age += dt;
        if (!b.held) {
          const k = Math.exp(-1.3 * dt);
          b.v = b.v.map(v => v * k);
          b.x += (b.v[0] + b.drift) * dt;
          b.y += (b.v[1] + 0.1 + 0.08 * Math.sin(b.age * 2 + b.ph)) * dt;
          b.z += b.v[2] * dt;
          if (b.age > b.life) {
            pop(b, b.r > 0.35);
            continue;
          }
          if (b.age > 0.5)
            for (const f of [S.girl, S.uni, S.zus()])
              if (f?.g.visible && !f.away && Math.abs(b.z - f.z) < 0.3 && Math.abs(b.x - f.x) < b.r + f.W * 0.22 && b.y > f.y && b.y < f.y + f.H + b.r) {
                pop(b, true);
                break;
              }
        }
        if (b.live) show(b);
      }
    }
  };
}
